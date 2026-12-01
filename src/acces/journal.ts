/**
 * Couche d'accès — Journal (PLAN-DE-LANCEMENT S1, S2).
 *
 * Mode API (`PUBLIC_DATA_SOURCE=api`) : `GET /public/api/v1/contenus/articles`, chargé à la
 * construction ; sinon `ARTICLES` de `src/data/content.ts`. Les catégories du Journal passent par
 * `@/acces/categories`.
 */
import { ARTICLES as ARTICLES_DEPART } from '@/data/content'
import type { Article } from '@/types'
import { versArticle, type ArticlePublic } from './adaptateurs'
import { lireGenere, lireGenereEn, SOURCE_API } from './source'

export function assemblerArticles(fr: ArticlePublic[], en: ArticlePublic[]): Article[] {
  const anglais = en.map(versArticle)
  return fr.map(versArticle).map((a) => {
    const traduit = anglais.find((x) => x.slug === a.slug)
    return { ...a, titreEn: traduit?.titre ?? null, extraitEn: traduit?.extrait ?? null }
  })
}

export const ARTICLES: Article[] = SOURCE_API
  ? assemblerArticles(
      lireGenere<ArticlePublic[]>('articles'),
      lireGenereEn<ArticlePublic[]>('articles') ?? [],
    )
  : ARTICLES_DEPART
