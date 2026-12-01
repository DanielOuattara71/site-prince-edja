import { photoFixe, srcsetFixe, type PhotoFixe } from '@/acces/photos'
import { donneesApiDisponibles } from '@/api/donnees-runtime'
import { useFamilleApi } from '@/api/useFamilleApi'
import type { ImagePublique } from '@/acces/adaptateurs'

/** Photo fixe d'un emplacement : build d'abord ; une fois l'API répondue, elle fait foi.
 *  Cloudinary inchangé ; `null` = aucune photo, repli au choix du composant. */
export function usePhotoFixe(cle: string): ImagePublique | null {
  const api = useFamilleApi<PhotoFixe[]>('photos-fixes')
  const construite = photoFixe(cle)
  if (!donneesApiDisponibles()) return construite
  if (api.etat === 'erreur' || api.actif === undefined) return construite
  return api.actif.find((p) => p.cle === cle)?.image ?? null
}

/** Variante `photoOuRepli`, runtime. */
export function usePhotoOuRepli(cle: string, repli: string): { src: string; srcSet?: string } {
  const image = usePhotoFixe(cle)
  if (!image) return { src: repli }
  return { src: image.url, srcSet: srcsetFixe(image) }
}
