import { useState } from 'react'
import { creerMagasin } from '@/api/magasinDonnees'
import { ContexteMagasinDonnees } from '@/api/contexteDonneesApi'

/** Un magasin par arbre React. StrictMode le remonte : les abonnements sont recrees, les
 *  promesses en vol du premier montage ne peuvent plus ecrire dans le second. */
export function FournisseurDonneesApi({ children }: { children: React.ReactNode }) {
  const [magasin] = useState(creerMagasin)
  return (
    <ContexteMagasinDonnees.Provider value={magasin}>
      {children}
    </ContexteMagasinDonnees.Provider>
  )
}
