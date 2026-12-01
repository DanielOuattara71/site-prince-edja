import {
  assemblerPageProjet,
  pageProjet,
  type PageProjet,
  type PageProjetPublique,
} from '@/acces/projets'
import { useFamilleApi } from '@/api/useFamilleApi'

/** Page de projet assemblée par l'API, rafraîchie en silence au montage. */
export function usePageProjet(slug: string): PageProjet | null {
  const pages = useFamilleApi<Record<string, PageProjetPublique>>('pages-projets')
  const page = pages.actif?.[slug]
  if (!page) return pageProjet(slug)
  return assemblerPageProjet(page, slug)
}
