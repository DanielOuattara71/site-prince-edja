import {
  assemblerPageProjet,
  assemblerProjets,
  pageProjet,
  type PageProjet,
  type PageProjetPublique,
} from '@/acces/projets'
import type { ProjetPublic } from '@/acces/adaptateurs'
import { useFamilleApi } from '@/api/useFamilleApi'

/** Page de projet assemblée par l'API, rafraîchie en silence au montage. */
export function usePageProjet(slug: string): PageProjet | null {
  const pages = useFamilleApi<Record<string, PageProjetPublique>>('pages-projets')
  const projets = useFamilleApi<ProjetPublic[]>('projets')
  const page = pages.fr?.[slug]
  if (!page) return pageProjet(slug)
  const traduits = projets.fr ? assemblerProjets(projets.fr, projets.en ?? []) : []
  return assemblerPageProjet(page, slug, traduits.find((p) => p.slug === slug))
}
