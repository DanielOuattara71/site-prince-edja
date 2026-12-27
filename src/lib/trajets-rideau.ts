import { matchPath } from 'react-router'

export type Carte = 'bijou' | 'episode' | 'article'

/**
 * Liste d'autorisation du rideau (choix du client, 27/12/2026) : le seul endroit à modifier.
 * Tout trajet absent de cette liste garde le fondu.
 *
 * `de` : la page quittée. `carte` : le lien cliqué est une carte de ce type, sur n'importe quelle
 * page ; la carte se déclare avec `state={depuisCarte('bijou')}`. Un lien « bijou suivant » ou un
 * résultat de recherche mène à la même adresse sans être une carte : il n'a pas de rideau.
 *
 * `ligne` : la page qui arrive commence par une zone si sombre que le bord du rideau s'y perd
 * (mesuré le 27/12/2026) ; une fine ligne ocre le souligne.
 */
type Trajet = ({ de: string } | { carte: Carte }) & { vers: string; ligne?: true }
const TRAJETS: Trajet[] = [
  { de: '/', vers: '/boutique' },
  { de: '/boutique', vers: '/', ligne: true },
  { carte: 'bijou', vers: '/boutique/:objet' },
  { carte: 'episode', vers: '/xplore/:slug', ligne: true },
  { carte: 'article', vers: '/journal/:slug' },
]

export const depuisCarte = (carte: Carte) => ({ carte })

export const trajetAutorise = (de: string, vers: string, etat?: { carte?: Carte } | null) =>
  TRAJETS.find(
    (trajet) =>
      matchPath(trajet.vers, vers) &&
      ('de' in trajet ? matchPath(trajet.de, de) : trajet.carte === etat?.carte),
  )
