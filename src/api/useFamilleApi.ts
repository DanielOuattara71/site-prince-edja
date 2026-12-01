import { useCallback, useEffect } from 'react'
import { useLangue } from '@/i18n/contexteLangue'
import { cleDonnees, useDonneesApi, type EtatChargement } from '@/api/contexteDonneesApi'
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
 * Charge une famille depuis l'API au montage et au changement de langue. Une seule langue
 * est demandée à la fois : l'API publique renvoie les champs traduits dans `langue`, inutile
 * donc de charger FR et EN en parallèle. Le cache 60 s garde chaque langue séparément.
 */
export function useFamilleApi<T>(famille: FamilleRuntime): FamilleApi<T> {
  const { langue } = useLangue()
  const { donnees, etat: etats, erreur, charger } = useDonneesApi()

  useEffect(() => {
    if (!donneesApiDisponibles()) return
    void charger(famille, langue)
  }, [charger, famille, langue])

  const recharger = useCallback(async () => {
    if (!donneesApiDisponibles()) return
    await charger(famille, langue, true)
  }, [charger, famille, langue])

  const cle = cleDonnees(famille, langue)
  const actif = donnees[cle] as T | undefined
  const etatBrut = etats[cle] ?? 'initial'
  const etat: EtatChargement =
    etatBrut === 'erreur' && actif
      ? 'pret'
      : etatBrut === 'initial' || etatBrut === 'chargement'
        ? 'chargement'
        : etatBrut

  return {
    actif,
    etat: donneesApiDisponibles() ? etat : 'pret',
    erreur: erreur[cle] ?? null,
    recharger,
    source: actif ? 'api' : 'build',
  }
}
