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

const ARTICLES_FR: Article[] = SOURCE_API
  ? lireGenere<ArticlePublic[]>('articles').map(versArticle)
  : ARTICLES_DEPART

/** Version anglaise des articles, si chargée ; alignée par slug ; repli FR au runtime. */
const ARTICLES_EN: Article[] = SOURCE_API
  ? (lireGenereEn<ArticlePublic[]>('articles') ?? []).map(versArticle)
  : []

export const ARTICLES: Article[] = ARTICLES_FR.map((a) => {
  const en = ARTICLES_EN.find((x) => x.slug === a.slug)
  return { ...a, titreEn: en?.titre ?? null, extraitEn: en?.extrait ?? null }
})
