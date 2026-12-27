import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { Devoile } from '@/components/motion/Devoile'
import { Reveal } from '@/components/motion/Reveal'
import { Tag } from '@/components/ui/Tag'
import { TitreAjuste } from '@/components/ui/TitreAjuste'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import { txt } from '@/lib/texteLangue'
import { srcsetContenu, SIZES_CARTE, SIZES_LARGE } from '@/lib/visuels'
import type { Article } from '@/types'
import { useLangue } from '@/i18n/contexteLangue'
import { depuisCarte } from '@/lib/trajets-rideau'

/** L'article dont le titre porte le vert de la maison. */
const EN_VERT = 'afrique-multitude-de-mondes'

function Reperes({ article }: { article: Article }) {
  const { langue, t } = useLangue()
  const date = [
    article.date ? formatDate(article.date, langue) : null,
    article.lecture ? `${article.lecture} ${t('journal.minLecture')}` : null,
  ].filter(Boolean)
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Tag tone={article.slug === EN_VERT ? 'sage' : 'light'}>{article.categorie}</Tag>
        {article.statut === 'à venir' && <Badge statut={article.statut} />}
      </div>
      {date.length > 0 && <p className="text-caption text-ink-500">{date.join(' · ')}</p>}
    </>
  )
}

const LIEN =
  'group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600'

/** L'article à la une du Journal : une grande image et un grand titre. */
export function ArticleEnGrand({ article }: { article: Article }) {
  const { langue, l } = useLangue()
  const titre = txt(article, 'titre', langue)
  const encre = 'text-ink-900 transition-colors duration-(--d-base) group-hover:text-leaf-600'
  return (
    <Link
      to={`/journal/${article.slug}`}
      state={depuisCarte('article')}
      className={cn(LIEN, 'grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-5')}
    >
      <Devoile
        rond={article.statut === 'publié' ? l({ fr: 'Lire', en: 'Read' }) : undefined}
        className="aspect-4/3 lg:col-span-8 lg:aspect-16/9"
      >
        {/* Le plus grand élément du premier écran : il n'attend pas le défilement. */}
        <ParallaxImage
          src={article.image}
          alt=""
          range={5}
          srcSet={srcsetContenu(article.image)}
          sizes={SIZES_LARGE}
          priority
          zoomOnHover
          className="h-full w-full"
        />
      </Devoile>
      <Reveal delay={0.08} className="space-y-4 lg:col-span-4 lg:pl-5">
        <Reperes article={article} />
        {/* Un titre long ferait une colonne de douze lignes en très grand. */}
        {titre.length > 30 ? (
          <h2 className={cn('font-display uppercase text-balance text-heading-md', encre)}>
            {titre}
          </h2>
        ) : (
          <TitreAjuste texte={titre} className={encre} />
        )}
        <p className="max-w-xl text-body-lg text-ink-700">{txt(article, 'extrait', langue)}</p>
      </Reveal>
    </Link>
  )
}

interface ArticleCardProps {
  article: Article
  /** Niveau du titre : 2 quand la carte suit directement le titre de la page. */
  niveau?: 2 | 3
  /** Format de l'image et place dans la rangée, pour la grille du Journal. */
  cadre?: string
  rang?: number
  sizes?: string
}

export function ArticleCard({ article, niveau = 3, cadre, rang = 0, sizes }: ArticleCardProps) {
  const Titre = `h${niveau}` as const
  const { langue, l } = useLangue()
  const rond = article.statut === 'publié' ? l({ fr: 'Lire', en: 'Read' }) : undefined
  const image = (
    <ParallaxImage
      src={article.image}
      alt=""
      ratio={cadre ? undefined : '16/10'}
      range={4}
      srcSet={srcsetContenu(article.image)}
      sizes={sizes ?? SIZES_CARTE}
      zoomOnHover
      className={cadre ? 'h-full w-full' : 'rounded-md'}
    />
  )
  return (
    <Link
      to={`/journal/${article.slug}`}
      state={depuisCarte('article')}
      className={cn(LIEN, 'flex h-full flex-col')}
    >
      {cadre ? (
        <Devoile rond={rond} rang={rang} className={cadre}>
          {image}
        </Devoile>
      ) : (
        <div data-rond={rond}>{image}</div>
      )}
      <div className="mt-5 flex flex-1 flex-col space-y-3">
        <Reperes article={article} />
        <Titre
          className={cn(
            'font-display uppercase transition-colors duration-(--d-base) group-hover:text-leaf-600',
            cadre ? 'max-w-2xl text-balance text-heading-md' : 'text-heading-sm',
            article.slug === EN_VERT ? 'text-leaf-600' : 'text-ink-900',
          )}
        >
          {txt(article, 'titre', langue)}
        </Titre>
        <p className={cn('text-ink-500', cadre ? 'max-w-xl text-body-lg' : 'text-body')}>
          {txt(article, 'extrait', langue)}
        </p>
      </div>
    </Link>
  )
}
