import {
  ARCHIVE,
  DESTINATIONS,
  EPISODES,
  EPISODES_XPLORE,
  PROJETS,
  SLUGS_EPISODES,
  TRAVEL_CITIES,
  assemblerEpisodes,
  assemblerProjets,
  assemblerVilles,
} from '@/acces/projets'
import {
  versArchive,
  versDestinations,
  type ArchivePublique,
  type DestinationPublique,
  type EpisodePublic,
  type ProjetPublic,
  type VillePublic,
} from '@/acces/adaptateurs'
import { useFamilleApi } from '@/api/useFamilleApi'

/** Projets, épisodes, destinations, villes et archive : rafraîchis en silence au montage. */
export function useProjets() {
  const projets = useFamilleApi<ProjetPublic[]>('projets')
  const episodes = useFamilleApi<EpisodePublic[]>('episodes')
  const villes = useFamilleApi<VillePublic[]>('villes')
  const destinations = useFamilleApi<DestinationPublique[]>('destinations')
  const archive = useFamilleApi<ArchivePublique[]>('archive')

  const projetsVifs = projets.fr ? assemblerProjets(projets.fr, projets.en ?? []) : PROJETS
  const episodesVifs = episodes.fr ? assemblerEpisodes(episodes.fr, episodes.en ?? []) : EPISODES
  const xplore = projets.fr?.find((p) => p.slug === 'xplore-cote-divoire')

  return {
    PROJETS: projetsVifs,
    EPISODES: episodesVifs,
    EPISODES_XPLORE: xplore ? episodesVifs.filter((e) => e.projetId === xplore.id) : EPISODES_XPLORE,
    TRAVEL_CITIES: villes.fr ? assemblerVilles(villes.fr, villes.en ?? []) : TRAVEL_CITIES,
    DESTINATIONS: destinations.fr
      ? versDestinations(destinations.fr, SLUGS_EPISODES)
      : DESTINATIONS,
    ARCHIVE: archive.fr ? archive.fr.map(versArchive) : ARCHIVE,
    recharger: () =>
      Promise.all([
        projets.recharger(),
        episodes.recharger(),
        villes.recharger(),
        destinations.recharger(),
        archive.recharger(),
      ]),
  }
}
