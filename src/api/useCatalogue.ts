import { useCallback, useEffect } from 'react'
import { CATALOGUE_BUILD, assemblerCatalogue, type CatalogueBoutique } from '@/acces/boutique'
import { useLangue } from '@/i18n/contexteLangue'
import { useDonneesApi, type EtatChargement } from '@/api/contexteDonneesApi'
import { donneesApiDisponibles } from '@/api/donnees-runtime'

export interface CatalogueLive extends CatalogueBoutique {
  etat: EtatChargement
  erreur: string | null
  recharger: () => Promise<void>
  source: 'api' | 'build'
}

/**
 * Catalogue de la boutique : données du build d'abord, remplacées par l'API au montage.
 * Les deux langues sont chargées — le français sert de base, l'anglais fournit les
 * traductions — et la clé de cache est propre à chaque langue.
 */
export function useCatalogue(): CatalogueLive {
  const { langue } = useLangue()
  const { produits, etat, erreur, charger } = useDonneesApi()

  useEffect(() => {
    if (!donneesApiDisponibles()) return
    void charger('fr')
    void charger('en')
  }, [charger])

  const recharger = useCallback(async () => {
    if (!donneesApiDisponibles()) return
    await charger(langue, true)
  }, [charger, langue])

  const base = produits.fr
  const catalogue = base ? assemblerCatalogue(base, produits.en ?? []) : CATALOGUE_BUILD

  const etatLangue = etat[langue] ?? 'initial'
  const manqueAnglais = langue === 'en' && !produits.en && etat.en !== 'erreur'
  const statue: EtatChargement =
    etatLangue === 'erreur' && base
      ? 'pret'
      : etatLangue === 'initial' || etatLangue === 'chargement' || manqueAnglais
        ? 'chargement'
        : etatLangue

  return {
    ...catalogue,
    etat: donneesApiDisponibles() ? statue : 'pret',
    erreur: erreur[langue] ?? null,
    recharger,
    source: base ? 'api' : 'build',
  }
}
