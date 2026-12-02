import { PAGES_LEGALES, construirePagesLegales, type PageLegaleAvecCorps } from '@/acces/site'
import { useFamilleApi } from '@/api/useFamilleApi'
import type { PageLegalePublique } from '@/acces/adaptateurs'

export function usePagesLegales(): PageLegaleAvecCorps[] {
  const api = useFamilleApi<PageLegalePublique[]>('pages-legales')
  return api.actif ? construirePagesLegales(api.actif) : PAGES_LEGALES
}
