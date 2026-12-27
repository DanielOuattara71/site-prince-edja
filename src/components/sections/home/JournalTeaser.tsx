import { useLangue } from '@/i18n/contexteLangue'
import { ARTICLES } from '@/acces/journal'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Stagger } from '@/components/motion/Stagger'
import { ArticleCard } from '@/components/cards/ArticleCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ArrowLink } from '@/components/ui/ArrowLink'

export function JournalTeaser() {
  const { l } = useLangue()
  if (ARTICLES.length === 0) return null

  return (
    <Section tone="light">
      <Container>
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
            lead={l({ fr: 'Tourisme, culture, nation branding et mémoires africaines : la lettre de route de Prince Edja.', en: 'Tourism, culture, nation branding and African memories: notes from the road by Prince Edja.' })}
          />
          <ArrowLink to="/journal" className="shrink-0">
            {l({ fr: 'Tous les articles', en: 'All articles' })}
          </ArrowLink>
        </div>

        <Stagger className="grid gap-10 md:grid-cols-3">
          {ARTICLES.slice(0, 3).map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </Stagger>
      </Container>
    </Section>
  )
}
