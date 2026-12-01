import { useCallback, useEffect, useRef, useState } from 'react'
import type { Langue } from '@/i18n/dictionnaire'
import {
  chargerDonnees,
  invaliderDonnees,
  type FamilleRuntime,
} from '@/api/donnees-runtime'
import {
  cleDonnees,
  ContexteDonneesApi,
  type EtatChargement,
} from '@/api/contexteDonneesApi'

/** Fournisseur sans effet de bord au montage : seules les pages qui consomment une famille
 *  déclenchent son chargement. Les JSON du build restent affichés jusqu'à l'arrivée de la
 *  réponse, puis l'état live prend le relais. */
export function FournisseurDonneesApi({ children }: { children: React.ReactNode }) {
  const [donnees, setDonnees] = useState<Record<string, unknown>>({})
  const [etat, setEtat] = useState<Record<string, EtatChargement>>({})
  const [erreur, setErreur] = useState<Record<string, string | null>>({})
  const vivant = useRef(true)

  const charger = useCallback(async (famille: FamilleRuntime, langue: Langue, forcer = false) => {
    const cle = cleDonnees(famille, langue)
    if (forcer) invaliderDonnees(famille, langue)
    setEtat((precedent) => ({ ...precedent, [cle]: 'chargement' }))
    setErreur((precedent) => ({ ...precedent, [cle]: null }))
    try {
      const valeur = await chargerDonnees(famille, langue)
      if (!vivant.current) return
      setDonnees((precedent) => ({ ...precedent, [cle]: valeur }))
      setEtat((precedent) => ({ ...precedent, [cle]: 'pret' }))
    } catch (e) {
      if (!vivant.current) return
      setErreur((precedent) => ({
        ...precedent,
        [cle]: e instanceof Error ? e.message : 'Chargement impossible',
      }))
      setEtat((precedent) => ({ ...precedent, [cle]: 'erreur' }))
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
    <ContexteDonneesApi.Provider value={{ donnees, etat, erreur, charger }}>
      {children}
    </ContexteDonneesApi.Provider>
  )
}
