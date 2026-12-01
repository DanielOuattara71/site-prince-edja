import { SITE, construireSite, type IdentitePublique } from '@/acces/site'
import { useFamilleApi } from '@/api/useFamilleApi'

/** Identité du site, rafraîchie depuis `GET /site` si l'API répond. */
export function useSite() {
  const api = useFamilleApi<IdentitePublique>('site')
  return api.actif ? construireSite(api.actif) : SITE
}
