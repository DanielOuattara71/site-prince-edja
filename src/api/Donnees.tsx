import { useSyncExternalStore, type ReactNode } from 'react'
import { abonnerDonnees, versionDonnees } from '@/acces/source'

/**
 * Redessine tout le site quand un nouvel instantané arrive. `rendu` est une fonction, et non des
 * `children` : React ignorerait des éléments identiques, et les pages garderaient les anciennes
 * valeurs. L'état des composants (panier, formulaires, filtres) est conservé.
 */
export function Donnees({ rendu }: { rendu: () => ReactNode }) {
  useSyncExternalStore(abonnerDonnees, versionDonnees, versionDonnees)
  return rendu()
}
