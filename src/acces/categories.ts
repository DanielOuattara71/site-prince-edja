/**
 * Couche d'accès — catégories des trois familles (PLAN-DE-LANCEMENT S1, S2 ; règle du client du
 * 06/11/2026 : les filtres publics sont les catégories de l'admin).
 *
 * Mode API : `GET /public/api/v1/categories?famille=article|projet|produit`, qui ne renvoie que
 * les catégories visibles et non vides ; sinon `src/data/categories.ts` (catégories de départ).
 * Le tri et le filtrage sont dans `@/lib/categories`.
 */
import { CATEGORIES as CATEGORIES_DEPART, type CategorieSite } from '@/data/categories'
import { versCategories, type CategoriePublique } from './adaptateurs'
import { lireFamille, SOURCE_API, surDonnees } from './source'

export type { FamilleCategorie, CategorieSite } from '@/data/categories'

// Une liste API vide ne vide pas les filtres : repli sur les catégories de départ (pas d'invention).
export let CATEGORIES: CategorieSite[] = CATEGORIES_DEPART
surDonnees(() => {
  if (!SOURCE_API) return
  const api = (['article', 'produit', 'projet'] as const).flatMap((famille) =>
    versCategories(famille, lireFamille<CategoriePublique[]>(`categories-${famille}`)),
  )
  CATEGORIES = api.length > 0 ? api : CATEGORIES_DEPART
})
