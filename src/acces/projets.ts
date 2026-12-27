/**
 * Couche d'accès — projets, épisodes, villes, destinations, archive et pages de projet. Le tracé de
 * la Côte d'Ivoire (`coteIvoire`) n'est pas un contenu administrable : c'est un fond de carte
 * (Natural Earth).
 */
import { EPISODES as EPISODES_DEPART } from '@/data/content'
import { DESTINATIONS as DESTINATIONS_DEPART, type Destination } from '@/data/destinations'
import { PROJETS as PROJETS_DEPART, type Projet } from '@/data/projets'
import { TRAVEL_CITIES as TRAVEL_CITIES_DEPART } from '@/data/content'
import type { TravelCity } from '@/types'
import { ARCHIVE as ARCHIVE_DEPART, type EntreeArchive } from '@/data/archive'
import type { Episode } from '@/types'
import {
  versArchive,
  versDestinations,
  versEpisode,
  versPartenaire,
  versProjet,
  versVille,
  type ArchivePublique,
  type ArticlePublic,
  type CheminsContenus,
  type DestinationPublique,
  type EpisodePublic,
  type PartenairePublic,
  type ProjetPublic,
  type VillePublic,
} from './adaptateurs'
import type { Partenaire } from '@/data/collaborations'
import { lireFamille, SOURCE_API, surDonnees } from './source'

export { FILTRES_PROJETS } from '@/data/projets'
export type { Projet, StatutProjet } from '@/data/projets'
export { TRAVEL_PARTNERS, TRAVEL_PROGRAMME } from '@/data/content'
export { CADRE_CARTE } from '@/data/destinations'
export type { Destination } from '@/data/destinations'
export { NAVIGATION_ARCHIVE, publiable } from '@/data/archive'
export type { Fiabilite, EntreeArchive } from '@/data/archive'
export { default as coteIvoire } from '@/data/geo/cote-ivoire.json'

export let EPISODES: Episode[] = []
/** Les épisodes du projet X'PLORE Côte d'Ivoire : /xplore n'indexe que ceux-là. */
export let EPISODES_XPLORE: Episode[] = []
export let PROJETS: Projet[] = []
export let DESTINATIONS: Destination[] = []
export let TRAVEL_CITIES: TravelCity[] = []
export let ARCHIVE: EntreeArchive[] = []
/** Chemin du site de chaque contenu liable, pour les `CibleInterne` de type `contenu`. */
export let CHEMINS: CheminsContenus = {}
let PAGES: Record<string, PageProjetPublique> = {}
let SLUGS_EPISODES = new Map<string, string>()

const versProjetDuSite = (p: ProjetPublic) =>
  versProjet(p, CHEMINS, { routeParDefaut: `/projets/${p.slug}` })

surDonnees(() => {
  if (!SOURCE_API) {
    EPISODES = EPISODES_XPLORE = EPISODES_DEPART
    PROJETS = PROJETS_DEPART
    DESTINATIONS = DESTINATIONS_DEPART
    TRAVEL_CITIES = TRAVEL_CITIES_DEPART
    ARCHIVE = ARCHIVE_DEPART
    return
  }
  const episodes = lireFamille<EpisodePublic[]>('episodes')
  const projets = lireFamille<ProjetPublic[]>('projets')
  const destinations = lireFamille<DestinationPublique[]>('destinations')
  const par = <T extends { id: string; slug?: string | null }>(liste: T[], prefixe: string) =>
    new Map(liste.flatMap((o) => (o.slug ? [[o.id, `${prefixe}${o.slug}`] as const] : [])))

  // Les produits publics n'ont pas d'identifiant (SCHEMAS § 12.2) : une cible vers un bijou ne se
  // résout pas. Une cible non publiée non plus : jamais de lien mort.
  CHEMINS = {
    episodes: par(episodes, '/xplore/'),
    articles: par(lireFamille<ArticlePublic[]>('articles'), '/journal/'),
    destinations: par(destinations, '/destinations/'),
    projets: par(projets, '/projets/'),
  }
  SLUGS_EPISODES = new Map(episodes.map((e) => [e.id, versEpisode(e).slug]))
  EPISODES = episodes.map(versEpisode)
  const xplore = projets.find((p) => p.slug === 'xplore-cote-divoire')
  EPISODES_XPLORE = xplore ? EPISODES.filter((e) => e.projetId === xplore.id) : []
  PROJETS = projets.map(versProjetDuSite)
  DESTINATIONS = versDestinations(destinations, SLUGS_EPISODES)
  TRAVEL_CITIES = lireFamille<VillePublic[]>('villes').map(versVille)
  ARCHIVE = lireFamille<ArchivePublique[]>('archive').map(versArchive)
  PAGES = lireFamille<Record<string, PageProjetPublique>>('pages-projets')
})

/** Page publique d'un projet (contrat 1.15.0 § 32.4) : tous ses contenus, déjà filtrés. */
export interface PageProjet {
  projet: Projet
  episodes: Episode[]
  destinations: Destination[]
  villes: TravelCity[]
  entrees: EntreeArchive[]
  partenaires: Partenaire[]
}

interface PageProjetPublique {
  projet: ProjetPublic
  episodes: EpisodePublic[]
  destinations: DestinationPublique[]
  villes: VillePublic[]
  entrees: ArchivePublique[]
  partenaires: PartenairePublic[]
}

/** La page d'un projet publié, ou `null` (les données de départ n'en ont pas). */
export function pageProjet(slug: string): PageProjet | null {
  const page = Object.hasOwn(PAGES, slug) ? PAGES[slug] : undefined
  if (!page) return null
  return {
    projet: versProjetDuSite(page.projet),
    // L'API trie par modification ; l'album d'une série se lit par numéro (E01, E02…).
    episodes: page.episodes
      .map(versEpisode)
      .sort((a, b) => a.numero.localeCompare(b.numero, 'fr')),
    destinations: versDestinations(page.destinations, SLUGS_EPISODES),
    villes: page.villes.map(versVille),
    entrees: page.entrees.map(versArchive),
    partenaires: page.partenaires.map(versPartenaire),
  }
}
