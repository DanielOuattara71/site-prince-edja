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
import { img } from '@/lib/images'
import { parNumero, parOrdre } from './ordre'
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

/** L'archive a sa propre page, plus complète que la page type d'un projet. */
const versProjetDuSite = (p: ProjetPublic) =>
  versProjet(p, CHEMINS, {
    routeParDefaut: p.slug === 'archive-dafrique' ? '/archive-afrique' : `/projets/${p.slug}`,
  })

/**
 * Visuel d'un projet sur sa carte : son affiche de l'admin, sinon une vraie photo de son sujet,
 * sinon rien (un motif de la maison prend la place).
 */
export function visuelDuProjet(projet: Projet): string {
  if (projet.image) return projet.image
  // L'affiche provisoire de la série annonçait Taï : c'est le lieu de ce film.
  if (projet.slug === 'xplore-cote-divoire')
    return EPISODES_XPLORE.find((e) => e.slug === 'la-foret-debout')?.image ?? ''
  if (projet.slug === 'taste-and-travel') return img('images/boutique/portes/mambo.jpg')
  return ''
}

/** Étapes de la carte : chacune porte le numéro de son film, et la route suit cet ordre. */
const etapes = (destinations: DestinationPublique[]): Destination[] =>
  parNumero(
    versDestinations(destinations, SLUGS_EPISODES).map((etape) => ({
      ...etape,
      numero: EPISODES.find((e) => e.slug === etape.episodeSlug)?.numero,
    })),
  )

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
  // Le dernier film d'abord : l'accueil et X'PLORE le mettent en avant.
  EPISODES = parNumero(episodes.map(versEpisode)).reverse()
  const xplore = projets.find((p) => p.slug === 'xplore-cote-divoire')
  EPISODES_XPLORE = xplore ? EPISODES.filter((e) => e.projetId === xplore.id) : []
  PROJETS = parOrdre(projets).map(versProjetDuSite)
  DESTINATIONS = etapes(destinations)
  TRAVEL_CITIES = parOrdre(lireFamille<VillePublic[]>('villes')).map(versVille)
  // Une entrée d'archive n'a pas d'ordre dans l'admin : l'alphabet, comme une bibliothèque.
  ARCHIVE = lireFamille<ArchivePublique[]>('archive')
    .map(versArchive)
    .sort((a, b) => a.titre.localeCompare(b.titre, 'fr'))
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
    episodes: parNumero(page.episodes.map(versEpisode)),
    destinations: etapes(page.destinations),
    villes: parOrdre(page.villes).map(versVille),
    entrees: page.entrees.map(versArchive),
    partenaires: page.partenaires.map(versPartenaire),
  }
}
