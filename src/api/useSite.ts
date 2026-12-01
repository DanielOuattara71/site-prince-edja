import { construireSite, type IdentitePublique } from '@/acces/site'
import { useFamilleApi } from '@/api/useFamilleApi'
import { usePhotoFixe } from '@/api/usePhotos'

/** Identité + photo d'accueil, rafraîchies depuis `/site` et `/photos-fixes`. */
export function useSite() {
  const api = useFamilleApi<IdentitePublique>('site')
  const heros = usePhotoFixe('accueil.heros')
  return construireSite(api.actif ?? null, heros)
}
