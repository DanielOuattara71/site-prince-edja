/**
 * Aperçu local de `dist/` avec les règles de `vercel.json` — vérification, jamais production.
 *
 * Ordre de Vercel : redirections, fichiers, réécritures (qui repassent par les fichiers), puis
 * `404.html` avec un statut 404. Seule la syntaxe utilisée ici est comprise (`:path*` final) ;
 * une règle d'une autre forme est refusée plutôt qu'interprétée de travers. Les réécritures vers
 * une autre origine (API) répondent 502 : aucun appel ne sort du poste.
 *
 *   node scripts/servir-vercel.mjs [port]   →   http://127.0.0.1:4174/
 */
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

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
  const joker = source.endsWith('/:path*')
  const prefixe = joker ? source.slice(0, -'/:path*'.length) : source
  if (/[:*(]/.test(prefixe)) throw new Error(`Règle non prise en charge : ${source}`)
  if (!joker) return chemin === prefixe ? destination : null
  if (chemin !== prefixe && !chemin.startsWith(`${prefixe}/`)) return null
  const reste = chemin.slice(prefixe.length + 1)
  return destination.replace(':path*', reste)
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
    if (/^https?:/.test(cible)) return { statut: 502 }
    courant = cible
    trouve = await fichier(courant)
  }
  return trouve
    ? { statut: 200, fichier: trouve }
    : { statut: 404, fichier: join(dist, '404.html') }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dist = resolve('dist')
  const regles = JSON.parse(await readFile(resolve('vercel.json'), 'utf8'))
  const port = Number(process.argv[2] ?? 4174)
  createServer(async (requete, reponse) => {
    try {
      const { pathname, search } = new URL(requete.url ?? '/', 'http://x')
      const r = await resoudre(dist, regles, decodeURIComponent(pathname))
      if (r.cible) return reponse.writeHead(r.statut, { Location: r.cible + search }).end()
      if (!r.fichier) return reponse.writeHead(r.statut).end()
      reponse.writeHead(r.statut, {
        'Content-Type': TYPES[extname(r.fichier).toLowerCase()] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
      })
      reponse.end(await readFile(r.fichier))
    } catch {
      reponse.writeHead(500).end('500')
    }
  }).listen(port, '127.0.0.1', () => console.log(`[vercel] http://127.0.0.1:${port}/`))
}
