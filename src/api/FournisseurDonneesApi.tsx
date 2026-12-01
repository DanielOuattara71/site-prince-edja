import { useCallback, useEffect, useRef, useState } from 'react'
import type { Langue } from '@/i18n/dictionnaire'
import type { ProduitPublic } from '@/schemas/api-publique'
import { chargerDonnees, invaliderDonnees } from '@/api/donnees-runtime'
import { ContexteDonneesApi, type EtatChargement } from '@/api/contexteDonneesApi'

/** Fournisseur sans effet de bord au montage : seules les pages qui consomment les données
 *  déclenchent le chargement (voir `useCatalogue`). Les JSON du build restent affichés
 *  jusqu'à l'arrivée de la réponse, puis l'état live prend le relais. */
export function FournisseurDonneesApi({ children }: { children: React.ReactNode }) {
  const [produits, setProduits] = useState<Partial<Record<Langue, ProduitPublic[]>>>({})
  const [etat, setEtat] = useState<Partial<Record<Langue, EtatChargement>>>({})
  const [erreur, setErreur] = useState<Partial<Record<Langue, string | null>>>({})
  const vivant = useRef(true)

  const charger = useCallback(async (langue: Langue, forcer = false) => {
    if (forcer) invaliderDonnees('produits', langue)
    setEtat((precedent) => ({ ...precedent, [langue]: 'chargement' }))
    setErreur((precedent) => ({ ...precedent, [langue]: null }))
    try {
      const valeur = await chargerDonnees<ProduitPublic[]>('produits', langue)
      if (!vivant.current) return
      setProduits((precedent) => ({ ...precedent, [langue]: valeur }))
      setEtat((precedent) => ({ ...precedent, [langue]: 'pret' }))
    } catch (e) {
      if (!vivant.current) return
      setErreur((precedent) => ({
        ...precedent,
        [langue]: e instanceof Error ? e.message : 'Chargement impossible',
      }))
      setEtat((precedent) => ({ ...precedent, [langue]: 'erreur' }))
    }
  }, [])

  // StrictMode remonte le fournisseur : les promesses du premier montage ne doivent
  // plus écrire dans l'état du second.
  useEffect(() => {
    vivant.current = true
    return () => {
      vivant.current = false
    }
  }, [])

  return (
    <ContexteDonneesApi.Provider value={{ produits, etat, erreur, charger }}>
      {children}
    </ContexteDonneesApi.Provider>
  )
}
