import { useSyncExternalStore } from 'react'

const jamais = () => () => {}

/**
 * Faux pendant l'hydratation, vrai juste après. Ce qui vient du navigateur (`localStorage`) ne
 * s'affiche qu'ensuite : sinon la première image diffère du HTML du serveur et React le jette.
 */
export function useHydrate(): boolean {
  return useSyncExternalStore(
    jamais,
    () => true,
    () => false,
  )
}
