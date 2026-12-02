/**
 * Chargement des données publiques au moment de la visite (et non plus seulement au build).
 *
 * Même contrat, mêmes schémas Zod que `scripts/charger-donnees.core.ts` : les JSON générés
 * restent le repli (SEO, hors ligne, API indisponible), la réponse live les remplace dès
 * qu'elle arrive. Cache mémoire court, par famille et par langue ; une seule requête en vol
 * par clé pour éviter de taper Render à chaque navigation.
 */
import { adresseApi } from '@/lib/formulaire'
import type { Langue } from '@/i18n/dictionnaire'
import {
  contenuPublic,
  ficheProduit,
  listeContenus,
  listePhotosFixes,
  pageContenus,
  pageProduits,
  pageProjet,
  type ProduitPublic,
} from '@/schemas/api-publique'

const TTL_MS = 60_000

export type FamilleRuntime =
  | 'produits'
  | 'articles'
  | 'episodes'
  | 'projets'
  | 'destinations'
  | 'presse'
  | 'distinctions'
  | 'jalons'
  | 'partenaires'
  | 'offres'
  | 'villes'
  | 'archive'
  | 'univers'
  | 'pages-projets'
  | 'galeries'
  | 'galerie'
  | 'pages-legales'
  | 'motif-contact'
  | 'photos-fixes'
  | 'site'
  | 'reglages'
  | 'etiquettes'

const cache = new Map<string, { valeur: unknown; expire: number }>()
const enCours = new Map<string, Promise<unknown>>()

async function lire<T>(chemin: string): Promise<T> {
  const base = adresseApi()
  if (!base) throw new Error('API non configurée')
  const reponse = await fetch(`${base}/public/api/v1${chemin}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  })
  if (!reponse.ok) throw new Error(`API ${reponse.status}`)
  return (await reponse.json()) as T
}

async function chargerProduits(langue: Langue): Promise<ProduitPublic[]> {
  const items: ProduitPublic[] = []
  for (let page = 1; ; page += 1) {
    const lot = pageProduits.parse(
      await lire(`/boutique/produits?langue=${langue}&pageSize=48&page=${page}`),
    )
    items.push(...lot.items)
    if (page >= lot.totalPages || lot.items.length === 0) break
  }
  // La liste porte `varianteIds`, la fiche porte `variantes`, `histoire`, `galerie`…
  return Promise.all(
    items.map(async (produit) => {
      const fiche = ficheProduit.parse(
        await lire(
          `/boutique/produits/${encodeURIComponent(produit.slug)}?type=${produit.type}&langue=${langue}`,
        ),
      )
      const { varianteIds, ...reste } = fiche
      return { ...produit, ...reste, varianteIds: varianteIds ?? produit.varianteIds }
    }),
  )
}

async function chargerContenus(famille: string, langue: Langue): Promise<unknown[]> {
  const items: unknown[] = []
  for (let page = 1; ; page += 1) {
    const lot = pageContenus.parse(
      await lire(`/contenus/${famille}?langue=${langue}&pageSize=100&page=${page}`),
    )
    items.push(...lot.items)
    if (items.length >= lot.total || lot.items.length === 0) break
  }
  // La liste d'articles ne porte pas le corps : la fiche seule le contient (§ 18.1).
  if (famille === 'articles') {
    return Promise.all(
      items.map(async (item) => {
        const objet = contenuPublic.parse(item)
        if (!objet.slug) return objet
        return {
          ...objet,
          ...contenuPublic.parse(
            await lire(`/contenus/articles/${encodeURIComponent(objet.slug)}?langue=${langue}`),
          ),
        }
      }),
    )
  }
  return items
}

async function chargerPagesProjets(langue: Langue): Promise<Record<string, unknown>> {
  const projets = (await chargerContenus('projets', langue)) as Array<{ slug?: string | null }>
  const pages: Record<string, unknown> = {}
  await Promise.all(
    projets.map(async (projet) => {
      if (!projet.slug) return
      pages[projet.slug] = pageProjet.parse(
        await lire(`/projets/${encodeURIComponent(projet.slug)}/page?langue=${langue}`),
      )
    }),
  )
  return pages
}

async function chargerGaleries(langue: Langue): Promise<Record<string, unknown>> {
  const galeries: Record<string, unknown> = {}
  await Promise.all(
    ['accueil', 'boutique'].map(async (emplacement) => {
      galeries[emplacement] = listeContenus.parse(
        await lire(`/galeries?emplacement=${emplacement}&langue=${langue}`),
      )
    }),
  )
  return galeries
}

const FAMILLES_CONTENUS = [
  'articles',
  'episodes',
  'projets',
  'destinations',
  'presse',
  'distinctions',
  'jalons',
  'partenaires',
  'offres',
  'villes',
  'archive',
  'motif-contact',
  'univers',
] as const

const CHARGEURS = {
  produits: chargerProduits,
  ...Object.fromEntries(FAMILLES_CONTENUS.map((f) => [f, (l: Langue) => chargerContenus(f, l)])),
  'pages-projets': chargerPagesProjets,
  galeries: chargerGaleries,
  'photos-fixes': async (langue: Langue) => listePhotosFixes.parse(await lire(`/photos-fixes?langue=${langue}`)).items,
  site: async (langue: Langue) => lire(`/site?langue=${langue}`),
  reglages: async (_langue: Langue) => lire(`/reglages`),
  etiquettes: async (langue: Langue) => lire(`/etiquettes?langue=${langue}`),
} as unknown as Record<FamilleRuntime, (langue: Langue) => Promise<unknown>>

/** Données live d'une famille, ou `null` si l'API n'est pas configurée. */
export function donneesApiDisponibles(): boolean {
  // Les tests de composants restent déterministes : aucun fetch réseau, données du build.
  if (import.meta.env.MODE === 'test') return false
  return adresseApi() !== null
}

export async function chargerDonnees<T>(famille: FamilleRuntime, langue: Langue): Promise<T> {
  const cle = `${famille}:${langue}`
  const valide = cache.get(cle)
  if (valide && valide.expire > Date.now()) return valide.valeur as T

  const enVol = enCours.get(cle)
  if (enVol) return enVol as Promise<T>

  const promesse = CHARGEURS[famille](langue)
    .then((valeur) => {
      cache.set(cle, { valeur, expire: Date.now() + TTL_MS })
      return valeur
    })
    .finally(() => {
      enCours.delete(cle)
    })
  enCours.set(cle, promesse)
  return promesse as Promise<T>
}

/** Force un rechargement (bouton « Réessayer »). */
export function invaliderDonnees(famille: FamilleRuntime, langue: Langue): void {
  cache.delete(`${famille}:${langue}`)
}
