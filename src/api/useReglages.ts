import { LANGUES, LANGUES_ACTIVES, type ReglagesPublics } from '@/acces/site'
import { useFamilleApi } from '@/api/useFamilleApi'

export function useReglages() {
  const api = useFamilleApi<ReglagesPublics>('reglages')
  return api.actif ?? null
}

/** Langues actives, runtime ; FR toujours ; repli `LANGUES_ACTIVES`. */
export function useLanguesActives() {
  const reglages = useReglages()
  const actives = reglages?.languesActives
  if (!actives) return LANGUES_ACTIVES
  const visibles = LANGUES.filter((l) => actives.includes(l.code))
  return visibles.length ? visibles : LANGUES.filter((l) => l.code === 'fr')
}
