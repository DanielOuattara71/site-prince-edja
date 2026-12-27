import { useLangue } from '@/i18n/contexteLangue'
import { autresArticles } from '@/acces/accueil'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { ArticleCard } from '@/components/cards/ArticleCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ArrowLink } from '@/components/ui/ArrowLink'

/** Une rangée de magazine, comme sur la page Journal : une photo large, une étroite. */
const PLACES = [
  { colonnes: 'lg:col-span-7', cadre: 'aspect-16/10', sizes: '(min-width: 64rem) 58vw, 100vw' },
  {
    colonnes: 'lg:col-span-5',
    cadre: 'aspect-16/10 lg:aspect-8/7',
    sizes: '(min-width: 64rem) 42vw, 100vw',
  },
]

export function JournalTeaser() {
  const { l } = useLangue()
  const articles = autresArticles().slice(0, PLACES.length)
  if (articles.length === 0) return null

  return (
    <Section tone="light" container={false} className="marge-large">
      <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHeading
          eyebrow={l({ fr: 'Le journal', en: 'The journal' })}
          title={
            <>
              {l({ fr: 'Idées & récits', en: 'Ideas & stories' })}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </>
          }
          lead={l({
            fr: 'Tourisme, culture, nation branding et mémoires africaines : la lettre de route de Prince Edja.',
            en: 'Tourism, culture, nation branding and African memories: notes from the road by Prince Edja.',
          })}
        />
        <ArrowLink to="/journal" className="shrink-0">
          {l({ fr: 'Tous les articles', en: 'All articles' })}
        </ArrowLink>
      </div>

      <div className="grid gap-x-5 gap-y-14 lg:grid-cols-12">
        {articles.map((article, rang) => {
          const place = PLACES[rang]!
          return (
            <Reveal key={article.slug} delay={rang * 0.08} className={place.colonnes}>
              <ArticleCard article={article} cadre={place.cadre} rang={rang} sizes={place.sizes} />
            </Reveal>
          )
        })}
      </div>
    </Section>
  )
}
