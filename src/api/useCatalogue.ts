import { CATALOGUE_BUILD, assemblerCatalogue, type CatalogueBoutique } from '@/acces/boutique'
import { useFamilleApi } from '@/api/useFamilleApi'
import type { ProduitPublic } from '@/schemas/api-publique'

export interface CatalogueLive extends CatalogueBoutique {
  etat: ReturnType<typeof useFamilleApi>['etat']
  erreur: string | null
  recharger: () => Promise<void>
  source: 'api' | 'build'
}

/** Catalogue de la boutique : données du build d'abord, remplacées par l'API au montage. */
export function useCatalogue(): CatalogueLive {
  const api = useFamilleApi<ProduitPublic[]>('produits')
  const catalogue = api.actif?.length ? assemblerCatalogue(api.actif, []) : CATALOGUE_BUILD
  return {
    ...catalogue,
    etat: api.etat,
    erreur: api.erreur,
    recharger: api.recharger,
    source: api.source,
  }
}
