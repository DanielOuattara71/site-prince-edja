import { ARTICLES, assemblerArticles } from '@/acces/journal'
import { useFamilleApi } from '@/api/useFamilleApi'
import type { ArticlePublic } from '@/acces/adaptateurs'

export function useArticles() {
  const api = useFamilleApi<ArticlePublic[]>('articles')
  return {
    articles: api.actif?.length ? assemblerArticles(api.actif, []) : ARTICLES,
    etat: api.etat,
    erreur: api.erreur,
    recharger: api.recharger,
    source: api.source,
  }
}
