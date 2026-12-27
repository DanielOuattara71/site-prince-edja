import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { Tag } from '@/components/ui/Tag'
import { formatDate } from '@/lib/format'
import { srcsetContenu, SIZES_CARTE, SIZES_LARGE } from '@/lib/visuels'
import type { Article } from '@/types'
import { useLangue } from '@/i18n/contexteLangue'
import { depuisCarte } from '@/lib/trajets-rideau'

interface ArticleCardProps {
  article: Article
  featured?: boolean
  /** Charge l'image sans attendre le défilement. Réservé à la une de la page, qui est
   *  aussi le plus grand élément peint : en `lazy`, c'est elle que le visiteur paie
   *  en premier. */
  priority?: boolean
  /** Niveau du titre : 2 quand la carte suit directement le titre de la page. */
  niveau?: 2 | 3
}

export function ArticleCard({ article, featured = false, priority = false, niveau = 3 }: ArticleCardProps) {
  const Titre = `h${niveau}` as const
  const { langue, t, l } = useLangue()
  const titre = langue === 'en' && article.titreEn ? article.titreEn : article.titre
  const extrait = langue === 'en' && article.extraitEn ? article.extraitEn : article.extrait
  return (
    <Link
      to={`/journal/${article.slug}`}
      state={depuisCarte('article')}
      className={
        featured
          ? 'group grid gap-8 lg:grid-cols-2 lg:items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600'
          : 'group flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600'
      }
    >
      <div data-rond={article.statut === 'publié' ? l({ fr: 'Lire', en: 'Read' }) : undefined}>
        <ParallaxImage
          src={article.image}
          alt=""
          ratio={featured ? '16/9' : '16/10'}
          range={featured ? 6 : 4}
          srcSet={srcsetContenu(article.image)}
          sizes={featured ? SIZES_LARGE : SIZES_CARTE}
          priority={priority}
          zoomOnHover
          className="rounded-md"
        />
      </div>
      <div className={featured ? 'space-y-4' : 'mt-5 flex flex-1 flex-col space-y-3'}>
        <div className="flex flex-wrap items-center gap-3">
          <Tag tone={article.slug === 'afrique-multitude-de-mondes' ? 'sage' : 'light'}>
            {article.categorie}
          </Tag>
          {article.statut === 'à venir' && <Badge statut={article.statut} />}
        </div>
        {(article.date || article.lecture) && (
          <p className="text-caption text-ink-500">
            {[
              article.date ? formatDate(article.date, langue) : null,
              article.lecture ? `${article.lecture} ${t('journal.minLecture')}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
        <Titre
          className={
            (featured
              ? 'font-display uppercase text-heading-md transition-colors duration-(--d-base) group-hover:text-leaf-600'
              : 'font-display uppercase text-heading-sm transition-colors duration-(--d-base) group-hover:text-leaf-600') +
            (article.slug === 'afrique-multitude-de-mondes' ? ' text-leaf-600' : ' text-ink-900')
          }
        >
          {titre}
        </Titre>
        <p className="text-body text-ink-500">{extrait}</p>
      </div>
    </Link>
  )
}
