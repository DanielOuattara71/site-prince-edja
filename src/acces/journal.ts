/** Couche d'accès — Journal : articles publiés, du plus récent au plus ancien. */
import { ARTICLES as ARTICLES_DEPART } from '@/data/content'
import type { Article } from '@/types'
import { versArticle, type ArticlePublic } from './adaptateurs'
import { lireFamille, SOURCE_API, surDonnees } from './source'

export let ARTICLES: Article[] = []
surDonnees(() => {
  ARTICLES = SOURCE_API ? lireFamille<ArticlePublic[]>('articles').map(versArticle) : ARTICLES_DEPART
})
