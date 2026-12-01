import { useCallback, useEffect } from 'react'
import { useLangue } from '@/i18n/contexteLangue'
import { cleDonnees, useDonneesApi, type EtatChargement } from '@/api/contexteDonneesApi'
import { donneesApiDisponibles, type FamilleRuntime } from '@/api/donnees-runtime'

export interface FamilleApi<T> {
  fr: T | undefined
  en: T | undefined
  etat: EtatChargement
  erreur: string | null
  recharger: () => Promise<void>
  source: 'api' | 'build'
}

/**
 * Charge une famille depuis l'API au montage. Le français sert de base (SEO, repli),
 * l'anglais fournit les traductions ; les deux sont mis en cache séparément.
 * Aucun fetch si l'API n'est pas configurée ou pendant les tests de composants.
 */
export function useFamilleApi<T>(famille: FamilleRuntime): FamilleApi<T> {
  const { langue } = useLangue()
  const { donnees, etat: etats, erreur, charger } = useDonneesApi()

  useEffect(() => {
    if (!donneesApiDisponibles()) return
    void charger(famille, 'fr')
    void charger(famille, 'en')
  }, [charger, famille])

  const recharger = useCallback(async () => {
    if (!donneesApiDisponibles()) return
    await charger(famille, langue, true)
  }, [charger, famille, langue])

  const cleActive = cleDonnees(famille, langue)
  const fr = donnees[cleDonnees(famille, 'fr')] as T | undefined
  const en = donnees[cleDonnees(famille, 'en')] as T | undefined
  const etatBrut = etats[cleActive] ?? 'initial'
  const etat: EtatChargement =
    etatBrut === 'erreur' && fr ? 'pret' : etatBrut === 'initial' || etatBrut === 'chargement' ? 'chargement' : etatBrut

  return {
    fr,
    en,
    etat: donneesApiDisponibles() ? etat : 'pret',
    erreur: erreur[cleActive] ?? null,
    recharger,
    source: fr ? 'api' : 'build',
  }
}
