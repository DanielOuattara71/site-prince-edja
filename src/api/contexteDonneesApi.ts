import { createContext, useContext } from 'react'
import type { MagasinDonnees } from '@/api/magasinDonnees'

export const ContexteMagasinDonnees = createContext<MagasinDonnees | null>(null)

/** Absence de fournisseur = erreur explicite : on ne masque pas un câblage manquant. */
export function useMagasinDonnees(): MagasinDonnees {
  const magasin = useContext(ContexteMagasinDonnees)
  if (!magasin) {
    throw new Error('useMagasinDonnees doit être utilisé dans <FournisseurDonneesApi>')
  }
  return magasin
}
