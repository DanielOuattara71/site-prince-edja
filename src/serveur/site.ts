/**
 * Serveur de pages : rend le HTML complet à la demande, à partir du dernier instantané de l'API.
 *
 * Le CDN garde chaque réponse, étiquetée. Une publication appelle `POST /vider-cache` : le serveur
 * relit l'API, enregistre le nouvel instantané, vide l'étiquette `site`, puis repasse sur les
 * pages. Si l'API ne répond pas, rien n'est vidé et la dernière version connue reste en ligne. Sans
 * version connue (mise en ligne récente, mémoire vidée), le contenu de secours livré avec le site
 * est servi : le 30/12/2026, l'API perdue avait entraîné tout le site avec elle.
 *
 * Chaque page porte le menu, le pied de page, la recherche et les données de tout le site : une
 * publication les concerne donc toutes, d'où l'étiquette commune. Les étiquettes par page et par
 * contenu servent à un vidage ciblé.
 *
 * Ce module ne connaît pas Vercel : `api/site.js` lui donne le cache et le CDN, l'aperçu local et
 * les tests les leurs.
 */
import { appliquerInstantane, instantaneCourant, type Instantane } from '@/acces/source'
import { pagesDuSite, rendreRoute } from '@/entry-server'
import { assemblerCoquille, assemblerPage, contenuTexte } from './entete'

export interface Dependances {
  gabarit: string
  /** Adresse de l'API, sans barre finale. */
  api: string
  /** Adresse publique du site : canoniques, plan du site. */
  origine: string
  /** Secret partagé avec l'API ; absent, le vidage est refusé. */
  secret?: string | undefined
  /** Mémoire partagée entre les instances du serveur. */
  memoire: {
    lire: (cle: string) => Promise<unknown>
    ecrire: (cle: string, valeur: unknown) => Promise<void>
  }
  /** Contenu public livré avec le site (`scripts/secours.mjs`), pour le jour où l'API manque. */
  secours?: Partial<Record<Langue, Instantane>>
  /** Retire du CDN toutes les réponses portant ces étiquettes. */
  vider: (etiquettes: string[]) => Promise<void>
  /** Travail à finir après la réponse. */
  arrierePlan: (travail: Promise<unknown>) => void
  appeler?: typeof fetch
  maintenant?: () => number
  attendre?: (ms: number) => Promise<void>
}

type Langue = 'fr' | 'en'
interface Connu {
  instantane: Instantane
  luLe: number
}

/** Filet : au-delà, l'instantané est relu en arrière-plan même sans publication. */
const FRAICHEUR_MS = 5 * 60_000
const DELAI_API_MS = 20_000
/** Attente de l'API avant de servir le secours ; la lecture continue en arrière-plan. */
const PATIENCE_MS = 5_000
const CDN_PAGE = 's-maxage=300, stale-while-revalidate=86400, stale-if-error=604800'
/** Page faite avec le secours : gardée peu de temps, le retour de l'API doit se voir vite. */
const CDN_SECOURS = 's-maxage=60, stale-while-revalidate=86400, stale-if-error=604800'
/** Une adresse inconnue est gardée peu de temps ; le vidage la retire aussi. */
const CDN_ABSENTE = 's-maxage=60, stale-if-error=3600'
const NAVIGATEUR = 'public, max-age=0, must-revalidate'
/** Pages propres à un visiteur, rendues par le navigateur : jamais dans le cache partagé. */
const PRIVEES = /^\/(?:commande|newsletter)(?:\/|$)/
/** Seuls paramètres qui changent le HTML ; les autres (`utm_…`) sont ignorés. */
const PARAMETRES: Record<string, string[]> = {
  '/boutique': ['type', 'categorie', 'disponible', 'createur', 'q', 'tri', 'page'],
}
const ETIQUETTES: [RegExp, string][] = [
  [/^\/$/, 'accueil'],
  [/^\/boutique$/, 'catalogue'],
  [/^\/boutique\/(.+)$/, 'produit'],
  [/^\/journal\/(.+)$/, 'article'],
]

async function empreinte(texte: string): Promise<string> {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte))
  return [...new Uint8Array(octets).slice(0, 8)].map((o) => o.toString(16).padStart(2, '0')).join('')
}

/** Comparaison à durée constante, sur les empreintes : la longueur du secret ne fuit pas. */
async function memeSecret(recu: string, attendu: string): Promise<boolean> {
  const [a, b] = await Promise.all(
    [recu, attendu].map(
      async (t) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))),
    ),
  )
  let ecart = 0
  for (let i = 0; i < 32; i += 1) ecart |= (a?.[i] ?? 0) ^ (b?.[i] ?? 0)
  return ecart === 0
}

export function etiquettesDePage(chemin: string): string[] {
  const propres = ETIQUETTES.flatMap(([motif, nom]) => {
    const trouve = motif.exec(chemin)
    if (!trouve) return []
    return [trouve[1] ? `${nom}-${encodeURIComponent(trouve[1]).slice(0, 200)}` : nom]
  })
  return ['site', ...propres]
}

export function creerServeurDuSite(deps: Dependances) {
  const appeler = deps.appeler ?? fetch
  const maintenant = deps.maintenant ?? Date.now
  const attendre = deps.attendre ?? ((ms) => new Promise<void>((r) => setTimeout(r, ms)))
  const connus = new Map<Langue, Connu>()
  const lectures = new Map<Langue, Promise<Connu>>()
  const cle = (langue: Langue) => `instantane:${langue}`

  async function lireApi(langue: Langue): Promise<Connu> {
    const reponse = await appeler(`${deps.api}/public/api/v1/instantane?langue=${langue}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(DELAI_API_MS),
    })
    if (!reponse.ok) throw new Error(`API : statut ${reponse.status}`)
    const lu = (await reponse.json()) as Instantane
    if (!lu.donnees || lu.langue !== langue) throw new Error('API : instantané illisible')
    const complet = { ...lu, empreinte: await empreinte(JSON.stringify(lu.donnees)) }
    // Un instantané que le site ne sait pas lire n'est ni gardé ni publié.
    await rendreAvec(complet, () => Promise.resolve())
    const connu = { instantane: complet, luLe: maintenant() }
    connus.set(langue, connu)
    await deps.memoire.ecrire(cle(langue), connu).catch((cause: unknown) => {
      console.warn('[site] mémoire partagée indisponible', cause)
    })
    return connu
  }

  /** Une seule lecture de l'API à la fois, par langue. */
  function relire(langue: Langue): Promise<Connu> {
    const enCours = lectures.get(langue)
    if (enCours) return enCours
    const lecture = lireApi(langue).finally(() => lectures.delete(langue))
    lectures.set(langue, lecture)
    return lecture
  }

  /** Le dernier instantané connu ; l'API n'est attendue que si aucun ne l'est. */
  async function obtenir(langue: Langue): Promise<Instantane> {
    const partage = (await deps.memoire.lire(cle(langue)).catch(() => null)) as Connu | null
    const local = connus.get(langue)
    const connu = partage && partage.luLe >= (local?.luLe ?? 0) ? partage : local
    if (!connu) return premiere(langue)
    connus.set(langue, connu)
    if (maintenant() - connu.luLe > FRAICHEUR_MS)
      deps.arrierePlan(
        relire(langue).catch((cause: unknown) => {
          console.warn('[site] API injoignable, dernière version connue gardée', cause)
        }),
      )
    return connu.instantane
  }

  /** Aucune version connue : l'API si elle répond à temps, sinon le secours. */
  async function premiere(langue: Langue): Promise<Instantane> {
    const secours = deps.secours?.[langue]
    const lecture = relire(langue)
    if (!secours) return (await lecture).instantane
    const protegee = lecture.catch((cause: unknown) => {
      console.warn('[site] API injoignable, contenu de secours servi', cause)
      return null
    })
    const lu = await Promise.race([protegee, attendre(PATIENCE_MS).then(() => null)])
    if (lu) return lu.instantane
    deps.arrierePlan(protegee)
    const arrive = connus.get(langue)
    if (arrive) return arrive.instantane
    // `luLe: 0` : périmé d'avance, donc relu à la prochaine page. Jamais en mémoire partagée.
    const instantane = { ...secours, empreinte: await empreinte(JSON.stringify(secours.donnees)) }
    connus.set(langue, { instantane, luLe: 0 })
    return instantane
  }

  // Les données du site sont communes au processus : un rendu à la fois, chacun avec les siennes.
  let file: Promise<unknown> = Promise.resolve()
  function rendreAvec<T>(instantane: Instantane, travail: () => Promise<T>): Promise<T> {
    const suivant = file.then(async () => {
      const courant = instantaneCourant()
      if (courant?.langue !== instantane.langue || courant.empreinte !== instantane.empreinte)
        appliquerInstantane(instantane)
      return travail()
    })
    file = suivant.catch(() => undefined)
    return suivant
  }

  const repondre = (
    corps: string,
    statut: number,
    type: string,
    cdn: string | null,
    etiquettes: string[] = [],
  ) =>
    new Response(corps, {
      status: statut,
      headers: {
        'content-type': `${type}; charset=utf-8`,
        'cache-control': cdn ? NAVIGATEUR : 'private, no-store',
        ...(cdn
          ? { 'vercel-cdn-cache-control': cdn, 'vercel-cache-tag': etiquettes.join(',') }
          : {}),
      },
    })

  async function page(url: URL): Promise<Response> {
    const instantane = await obtenir('fr')
    if (PRIVEES.test(url.pathname))
      return repondre(assemblerCoquille(deps.gabarit, instantane), 200, 'text/html', null)

    const cdn = connus.get('fr')?.luLe === 0 ? CDN_SECOURS : CDN_PAGE
    const chemin = decodeURIComponent(url.pathname)
    const requete = new URLSearchParams(
      (PARAMETRES[chemin] ?? []).flatMap((nom) => {
        const valeur = url.searchParams.get(nom)
        return valeur ? [[nom, valeur.slice(0, 100)]] : []
      }),
    ).toString()
    return rendreAvec(instantane, async () => {
      const existe = pagesDuSite().some((p) => p.chemin === chemin)
      const ancienne = existe ? undefined : redirections(instantane).get(chemin)
      if (ancienne) {
        const reponse = repondre('', 308, 'text/plain', CDN_PAGE, etiquettesDePage(chemin))
        reponse.headers.set('location', encodeURI(ancienne))
        return reponse
      }
      const rendue = await rendreRoute(`${encodeURI(chemin)}${requete ? `?${requete}` : ''}`, deps.origine)
      if (!rendue) throw new Error(`Page sans balises : ${chemin}`)
      const html = assemblerPage(
        deps.gabarit,
        existe ? rendue : { ...rendue, indexable: false, donneesStructurees: [] },
        deps.origine,
        instantane,
      )
      return repondre(
        html,
        existe ? 200 : 404,
        'text/html',
        existe ? cdn : CDN_ABSENTE,
        etiquettesDePage(chemin),
      )
    })
  }

  async function plan(): Promise<Response> {
    const instantane = await obtenir('fr')
    const adresses = await rendreAvec(instantane, () =>
      Promise.resolve(pagesDuSite().filter((p) => p.indexable)),
    )
    const lignes = adresses.map(
      (p) => `  <url><loc>${contenuTexte(encodeURI(`${deps.origine}${p.chemin}`))}</loc></url>`,
    )
    return repondre(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lignes.join('\n')}\n</urlset>\n`,
      200,
      'application/xml',
      CDN_PAGE,
      ['site'],
    )
  }

  async function vidage(requete: Request, origine: string): Promise<Response> {
    if (requete.method !== 'POST') return repondre('', 405, 'text/plain', null)
    const recu = requete.headers.get('authorization')?.replace(/^Bearer /, '') ?? ''
    if (!deps.secret || !(await memeSecret(recu, deps.secret)))
      return repondre('', 401, 'text/plain', null)
    try {
      // D'abord les nouvelles données, ensuite le vidage : jamais une page sans contenu.
      await Promise.all([lireApi('fr'), lireApi('en')])
    } catch (cause) {
      console.error('[site] vidage refusé, API illisible', cause)
      return repondre('{"erreur":"API illisible"}', 502, 'application/json', null)
    }
    await deps.vider(['site'])
    deps.arrierePlan(repasser(origine))
    return repondre('{"vide":true}', 200, 'application/json', null)
  }

  /**
   * Une page dont le rendu avait commencé avant le vidage a pu être gardée juste après : second
   * vidage, puis passage sur les pages pour que les visiteurs les trouvent prêtes.
   */
  async function repasser(origine: string): Promise<void> {
    try {
      await attendre(2000)
      await deps.vider(['site'])
      const instantane = await obtenir('fr')
      const pages = await rendreAvec(instantane, () => Promise.resolve(pagesDuSite()))
      const chemins = ['/donnees.json?langue=fr', ...pages.slice(0, 60).map((p) => encodeURI(p.chemin))]
      for (let i = 0; i < chemins.length; i += 5)
        await Promise.allSettled(
          chemins.slice(i, i + 5).map((c) =>
            appeler(`${origine}${c}`, { signal: AbortSignal.timeout(10_000) }).then((r) => r.text()),
          ),
        )
    } catch (cause) {
      console.warn('[site] passage après vidage incomplet', cause)
    }
  }

  return {
    async traiter(requete: Request): Promise<Response> {
      const url = new URL(requete.url)
      try {
        if (url.pathname === '/vider-cache') return await vidage(requete, url.origin)
        if (requete.method !== 'GET' && requete.method !== 'HEAD')
          return repondre('', 405, 'text/plain', null)
        if (url.pathname === '/donnees.json') {
          const langue = url.searchParams.get('langue') === 'en' ? 'en' : 'fr'
          const corps = JSON.stringify(await obtenir(langue))
          const cdn = connus.get(langue)?.luLe === 0 ? CDN_SECOURS : CDN_PAGE
          return repondre(corps, 200, 'application/json', cdn, ['site'])
        }
        if (url.pathname === '/sitemap.xml') return await plan()
        // Un fichier absent n'est pas une page : pas de rendu pour rien.
        if (/\.[a-z0-9]{2,5}$/i.test(url.pathname))
          return repondre('Fichier introuvable', 404, 'text/plain', CDN_ABSENTE, ['site'])
        if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
          const reponse = repondre('', 308, 'text/plain', CDN_PAGE, ['site'])
          reponse.headers.set('location', `/${url.pathname.replace(/^\/+|\/+$/g, '')}${url.search}`)
          return reponse
        }
        return await page(url)
      } catch (cause) {
        if (cause instanceof URIError) return repondre('Adresse illisible', 400, 'text/plain', null)
        // Le CDN sert alors sa dernière copie (`stale-if-error`) ; sans copie, cette page.
        console.error('[site] page impossible', url.pathname, cause)
        const reponse = repondre(PAGE_INDISPONIBLE, 503, 'text/html', null)
        reponse.headers.set('retry-after', '30')
        return reponse
      }
    },
  }
}

/** Anciennes adresses d'un contenu renommé → adresse actuelle (contrat 1.25.0 § 42). */
function redirections(instantane: Instantane): Map<string, string> {
  const liste = (instantane.donnees['redirections'] ?? []) as { de: string; vers: string }[]
  return new Map(liste.map((r) => [r.de, r.vers]))
}

const PAGE_INDISPONIBLE = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><meta http-equiv="refresh" content="20"><title>Prince Edja</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#14100b;color:#f5ede0;font-family:system-ui,sans-serif;text-align:center;padding:1.5rem}a{color:inherit}</style>
</head><body><main><h1>Prince Edja</h1><p>Le site revient dans un instant. Cette page se recharge toute seule.</p></main></body></html>`
