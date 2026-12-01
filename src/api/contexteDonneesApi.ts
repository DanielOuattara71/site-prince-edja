import { createContext, useContext } from 'react'
import type { Langue } from '@/i18n/dictionnaire'
import type { FamilleRuntime } from '@/api/donnees-runtime'

export type EtatChargement = 'initial' | 'chargement' | 'pret' | 'erreur'

const cle = (famille: FamilleRuntime, langue: Langue) => `${famille}:${langue}`

export interface ContexteDonneesApi {
  donnees: Record<string, unknown>
  etat: Record<string, EtatChargement>
  erreur: Record<string, string | null>
  charger: (famille: FamilleRuntime, langue: Langue, forcer?: boolean) => Promise<void>
}

export const ContexteDonneesApi = createContext<ContexteDonneesApi | null>(null)

/** Sans fournisseur (tests de composants, rendu isolé), on retombe sur les données du build :
 *  aucun fetch, aucun état de chargement — jamais une page vide à cause d'un contexte absent. */
const CONTEXTE_REPLI: ContexteDonneesApi = {
  donnees: {},
  etat: {},
  erreur: {},
  charger: async () => {},
}

export function useDonneesApi(): ContexteDonneesApi {
  return useContext(ContexteDonneesApi) ?? CONTEXTE_REPLI
}

export { cle as cleDonnees }
