import { etiquettes, type Etiquette } from '@/acces/tags'
import { useFamilleApi } from '@/api/useFamilleApi'

/** Étiquettes du vocabulaire admin, runtime + repli build. */
export function useEtiquettes(): Etiquette[] {
  const api = useFamilleApi<Etiquette[]>('etiquettes')
  return api.actif?.length ? api.actif : etiquettes
}
