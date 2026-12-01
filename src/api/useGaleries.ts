import { GALLERY, CHEMINS } from '@/acces/preuves'
import { GALERIE_SHOP } from '@/acces/boutique'
import { versGalerie, versGalerieBoutique, type GaleriePublique } from '@/acces/adaptateurs'
import { useFamilleApi } from '@/api/useFamilleApi'
import type { GalleryItem, GalerieImage } from '@/types'

/** Galerie d'accueil : build d'abord, API silencieuse ensuite, Cloudinary inchangé. */
export function useGalerieAccueil(): GalleryItem[] {
  const api = useFamilleApi<GaleriePublique[]>('galerie')
  const items = (api.actif ?? [])
    .filter((g) => g.emplacement === 'accueil')
    .slice()
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
    .map((g) => versGalerie(g, CHEMINS))
  return items.length > 0 ? items : GALLERY
}

/** Lookbook boutique : `GET /galeries?emplacement=boutique`, build d'abord, API silencieuse. */
export function useGalerieBoutique(): GalerieImage[] {
  const api = useFamilleApi<Record<string, { items: GaleriePublique[] }>>('galeries')
  const items = (api.actif?.boutique?.items ?? [])
    .slice()
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
    .map(versGalerieBoutique)
  return items.length > 0 ? items : GALERIE_SHOP
}
