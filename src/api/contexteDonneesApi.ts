import { createContext, useContext } from 'react'
import type { Langue } from '@/i18n/dictionnaire'
import type { ProduitPublic } from '@/schemas/api-publique'

export type EtatChargement = 'initial' | 'chargement' | 'pret' | 'erreur'

export interface ContexteDonneesApi {
  produits: Partial<Record<Langue, ProduitPublic[]>>
  etat: Partial<Record<Langue, EtatChargement>>
  erreur: Partial<Record<Langue, string | null>>
  charger: (langue: Langue, forcer?: boolean) => Promise<void>
}

export const ContexteDonneesApi = createContext<ContexteDonneesApi | null>(null)

export function useDonneesApi(): ContexteDonneesApi {
  const contexte = useContext(ContexteDonneesApi)
  if (!contexte) {
    throw new Error('useDonneesApi doit être utilisé dans <FournisseurDonneesApi>')
  }
  return contexte
}
