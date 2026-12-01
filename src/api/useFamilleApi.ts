import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { useLangue } from '@/i18n/contexteLangue'
import { useMagasinDonnees } from '@/api/contexteDonneesApi'
import { cleDonnees, type EtatChargement } from '@/api/magasinDonnees'
import { donneesApiDisponibles, type FamilleRuntime } from '@/api/donnees-runtime'

export interface FamilleApi<T> {
  /** Données dans la langue active : l'API renvoie déjà les champs traduits. */
  actif: T | undefined
  etat: EtatChargement
  erreur: string | null
  recharger: () => Promise<void>
  source: 'api' | 'build'
}

/**
 * Un abonnement par clé `famille:langue` : le chargement d'une autre famille ne re-rend
 * aucun consommateur. Une seule langue demandée à la fois, l'API renvoyant les champs
 * traduits dans `langue`.
 */
export function useFamilleApi<T>(famille: FamilleRuntime): FamilleApi<T> {
  const { langue } = useLangue()
  const magasin = useMagasinDonnees()
  const cle = cleDonnees(famille, langue)

  const actif = useSyncExternalStore(
    magasin.abonner,
    () => magasin.instantane().donnees[cle] as T | undefined,
    () => undefined,
  )
  const etatBrut = useSyncExternalStore(
    magasin.abonner,
    () => magasin.instantane().etat[cle] ?? 'initial',
    () => 'initial' as EtatChargement,
  )
  const erreur = useSyncExternalStore(
    magasin.abonner,
    () => magasin.instantane().erreur[cle] ?? null,
    () => null,
  )

  useEffect(() => {
    if (!donneesApiDisponibles()) return
    void magasin.charger(famille, langue)
  }, [magasin, famille, langue])

  const recharger = useCallback(async () => {
    if (!donneesApiDisponibles()) return
    await magasin.charger(famille, langue, true)
  }, [magasin, famille, langue])

  const etat: EtatChargement =
    etatBrut === 'erreur' && actif
      ? 'pret'
      : etatBrut === 'initial' || etatBrut === 'chargement'
        ? 'chargement'
        : etatBrut

  return {
    actif,
    etat: donneesApiDisponibles() ? etat : 'pret',
    erreur,
    recharger,
    source: actif !== undefined ? 'api' : 'build',
  }
}
