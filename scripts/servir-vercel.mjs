/**
 * Aperçu local de `dist/` avec les règles de `vercel.json` — vérification, jamais production.
 *
 * Ordre de Vercel : redirections, fichiers, réécritures (qui repassent par les fichiers), puis
 * `404.html` avec un statut 404. En mode API, la réécriture finale mène au serveur de pages, derrière
 * un CDN local qui imite celui de Vercel (durées, copies périmées, vidage par étiquette). Seule la syntaxe utilisée ici est comprise (`:path*` final) ;
 * une règle d'une autre forme est refusée plutôt qu'interprétée de travers. Les réécritures vers
 * une autre origine (API) répondent 502 : aucun appel ne sort du poste.
 *
 *   node scripts/servir-vercel.mjs [port]   →   http://127.0.0.1:4174/
 */
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

/** Applique une règle à un chemin ; `null` si elle ne le concerne pas. */
export function appliquerRegle({ source, destination }, chemin) {
  if (source === '/(.*)') return destination
  const joker = source.endsWith('/:path*')
  const prefixe = joker ? source.slice(0, -'/:path*'.length) : source
  if (/[:*(]/.test(prefixe)) throw new Error(`Règle non prise en charge : ${source}`)
  if (!joker) return chemin === prefixe ? destination : null
  if (chemin !== prefixe && !chemin.startsWith(`${prefixe}/`)) return null
  const reste = chemin.slice(prefixe.length + 1)
  return destination.replace(':path*', reste)
}

/** En-têtes de `vercel.json` : ses `source` sont ici de vraies expressions régulières. */
export const entetesDe = (regles, chemin) =>
  Object.fromEntries(
    (regles.headers ?? [])
      .filter((r) => new RegExp(`^${r.source}$`).test(chemin))
      .flatMap((r) => r.headers.map((h) => [h.key.toLowerCase(), h.value])),
  )

/**
 * Cache du CDN, comme Vercel le documente : clé = adresse complète, durée `s-maxage`, copie
 * périmée servie pendant `stale-while-revalidate` ou en cas d'erreur 5xx (`stale-if-error`),
 * retrait par étiquette.
 */
export function creerCdn(origine) {
  const copies = new Map()
  const duree = (regle, nom) => Number(new RegExp(`${nom}=(\\d+)`).exec(regle)?.[1] ?? 0) * 1000
  async function demander(requete) {
    const reponse = await origine(requete)
    const regle = reponse.headers.get('vercel-cdn-cache-control')
    const copie = {
      statut: reponse.status,
      entetes: Object.fromEntries(
        [...reponse.headers].filter(([nom]) => !nom.startsWith('vercel-c')),
      ),
      corps: Buffer.from(await reponse.arrayBuffer()),
      etiquettes: (reponse.headers.get('vercel-cache-tag') ?? '').split(','),
      regle: regle ?? '',
      le: Date.now(),
    }
    if (regle && requete.method === 'GET' && copie.statut < 500) copies.set(requete.url, copie)
    return copie
  }
  return {
    vider: (etiquettes) => {
      for (const [url, copie] of copies)
        if (copie.etiquettes.some((e) => etiquettes.includes(e))) copies.delete(url)
    },
    async servir(requete) {
      const copie = requete.method === 'GET' ? copies.get(requete.url) : undefined
      if (!copie) return { ...(await demander(requete)), cache: 'MISS' }
      const age = Date.now() - copie.le
      const frais = duree(copie.regle, 's-maxage')
      if (age <= frais) return { ...copie, cache: 'HIT' }
      if (age <= frais + duree(copie.regle, 'stale-while-revalidate')) {
        void demander(requete).catch(() => {})
        return { ...copie, cache: 'STALE' }
      }
      const neuve = await demander(requete)
      if (neuve.statut >= 500 && age <= frais + duree(copie.regle, 'stale-if-error'))
        return { ...copie, cache: 'STALE' }
      return { ...neuve, cache: 'MISS' }
    },
  }
}

export async function resoudre(dist, regles, chemin) {
  const nu = chemin.length > 1 ? chemin.replace(/\/+$/, '') : chemin
  for (const regle of regles.redirects ?? []) {
    const cible = appliquerRegle(regle, nu)
    if (cible !== null) return { statut: 308, cible }
  }
  const fichier = async (c) => {
    const base = normalize(join(dist, c))
    if (!base.startsWith(dist)) return null
    for (const candidat of [base, join(base, 'index.html')]) {
      if ((await stat(candidat).catch(() => null))?.isFile()) return candidat
    }
    return null
  }
  let courant = nu
  let trouve = await fichier(courant)
  for (const regle of regles.rewrites ?? []) {
    if (trouve) break
    const cible = appliquerRegle(regle, courant)
    if (cible === null) continue
    if (/^https?:/.test(cible)) return { statut: 502, api: new URL(cible).pathname }
    if (cible === '/api/site') return { serveur: true }
    courant = cible
    trouve = await fichier(courant)
  }
  return trouve
    ? { statut: 200, fichier: trouve }
    : { statut: 404, fichier: join(dist, '404.html') }
}

/** Le serveur de pages, avec une mémoire et un CDN locaux (`api/site.js` pour ceux de Vercel). */
async function serveurDePages(vider) {
  const charger = (f) => import(pathToFileURL(resolve('dist-ssr', f)).href)
  const { creerServeurDuSite, ORIGINE_SITE } = await charger('entry-server.js')
  const memoire = new Map()
  const serveur = creerServeurDuSite({
    gabarit: (await charger('gabarit.js')).default,
    api: process.env.PUBLIC_API_URL ?? 'http://localhost:3000',
    origine: process.env.ORIGINE ?? ORIGINE_SITE,
    secret: process.env.SITE_PURGE_SECRET,
    secours: (await charger('secours.js')).default,
    memoire: {
      lire: async (cle) => memoire.get(cle),
      ecrire: async (cle, valeur) => void memoire.set(cle, valeur),
    },
    vider: async (etiquettes) => vider(etiquettes),
    arrierePlan: (travail) => void travail,
  })
  return (requete) => serveur.traiter(requete)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dist = resolve('dist')
  // L'API locale sert aussi ses images : la politique de sécurité l'admet, dans cet aperçu seulement.
  const locale = process.env.PUBLIC_API_URL
  const texte = await readFile(resolve('vercel.json'), 'utf8')
  const regles = JSON.parse(
    locale
      ? texte.replaceAll(/((?:img|media|connect)-src 'self')/g, `$1 ${new URL(locale).origin}`)
      : texte,
  )
  const port = Number(process.argv[2] ?? 4174)
  let cdn = null
  if (await stat(resolve('dist-ssr/gabarit.js')).catch(() => null)) {
    const pages = await serveurDePages((etiquettes) => cdn.vider(etiquettes))
    cdn = creerCdn(pages)
  }
  createServer(async (requete, reponse) => {
    try {
      const { pathname, search } = new URL(requete.url ?? '/', 'http://x')
      const r = await resoudre(dist, regles, decodeURIComponent(pathname))
      const entetes = entetesDe(regles, pathname)
      if (r.cible) return reponse.writeHead(r.statut, { Location: r.cible + search }).end()
      const corps = []
      for await (const morceau of requete) corps.push(morceau)
      // Vers l'API : celle de `PUBLIC_API_URL`, jamais l'API en ligne écrite dans `vercel.json`.
      if (r.api && locale) {
        const { host: _, connection: __, ...recus } = requete.headers
        const lu = await fetch(new URL(r.api + search, locale), {
          method: requete.method,
          headers: recus,
          ...(corps.length > 0 ? { body: Buffer.concat(corps) } : {}),
        })
        const { 'content-encoding': ___, 'content-length': ____, ...rendus } = Object.fromEntries(
          lu.headers,
        )
        reponse.writeHead(lu.status, { ...rendus, 'set-cookie': lu.headers.getSetCookie() })
        return reponse.end(Buffer.from(await lu.arrayBuffer()))
      }
      if (r.serveur && cdn) {
        const lu = await cdn.servir(
          new Request(`http://127.0.0.1:${port}${requete.url}`, {
            method: requete.method,
            headers: { authorization: requete.headers.authorization ?? '' },
            ...(corps.length > 0 ? { body: Buffer.concat(corps) } : {}),
          }),
        )
        const texte = /text|json|xml/.test(lu.entetes['content-type'] ?? '')
        const compresse = texte && /gzip/.test(requete.headers['accept-encoding'] ?? '')
        reponse.writeHead(lu.statut, {
          ...entetes,
          ...lu.entetes,
          'x-vercel-cache': lu.cache,
          ...(compresse ? { 'content-encoding': 'gzip' } : {}),
        })
        return reponse.end(compresse ? gzipSync(lu.corps) : lu.corps)
      }
      if (!r.fichier) return reponse.writeHead(r.statut ?? 404).end()
      const type = TYPES[extname(r.fichier).toLowerCase()] ?? 'application/octet-stream'
      const compresse =
        /text|json|svg/.test(type) && /gzip/.test(requete.headers['accept-encoding'] ?? '')
      const contenu = await readFile(r.fichier)
      reponse.writeHead(r.statut, {
        'cache-control': 'no-store',
        ...entetes,
        'content-type': type,
        ...(compresse ? { 'content-encoding': 'gzip' } : {}),
      })
      reponse.end(compresse ? gzipSync(contenu) : contenu)
    } catch (cause) {
      console.error(cause)
      reponse.writeHead(500).end('500')
    }
  }).listen(port, '127.0.0.1', () => console.log(`[vercel] http://127.0.0.1:${port}/`))
}
