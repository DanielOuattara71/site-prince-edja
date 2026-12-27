import { useLangue } from '@/i18n/contexteLangue'
import { compter, majuscule } from '@/lib/compter'
import { UNIVERS } from '@/acces/preuves'
import { cn } from '@/lib/cn'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ArrowLink } from '@/components/ui/ArrowLink'

const HEADER_OFFSET = 96
const STACK_STEP = 14

export function UniversStack() {
  const { l } = useLangue()
  if (UNIVERS.length === 0) return null
  const n = UNIVERS.length
  const lastIndex = n - 1

  return (
    <Section tone="light">
      <Container>
        <SectionHeading
          eyebrow={l({ fr: `Les ${compter(n, 'fr', 'piliers', 'piliers')}`, en: `The ${compter(n, 'en', 'pillars', 'pillars')}` })}
          title={
            <>
              Raconter. Explorer.
              <br />
              Faire rayonner
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </>
          }
          lead={l({ fr: `${majuscule(compter(n, 'fr', 'une manière', 'manières'))} de servir le récit africain, du terrain à la scène.`, en: `${majuscule(compter(n, 'en', 'one way', 'ways'))} to serve the African story, from the field to the stage.` })}
        />

        <div className="mt-16">
          {UNIVERS.map((univers, index) => {
            const isLast = index === lastIndex
            return (
              <article
                key={univers.numero}
                style={{ top: `${HEADER_OFFSET + index * STACK_STEP}px` }}
                className={cn(
                  'sticky mb-6 grid gap-4 rounded-xl border p-8 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-8 sm:p-10',
                  isLast
                    ? 'grain overlay-forest border-forest-900 text-cream-100'
                    : 'border-sand-200 bg-sand-100 text-ink-900',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'font-display text-heading-md',
                    isLast ? 'text-gold-400' : 'text-clay-500',
                  )}
                >
                  {univers.numero}
                </span>
                <div>
                  <h3 className="font-display uppercase text-heading-sm sm:text-heading-md">
                    {univers.nom}
                  </h3>
                  <p
                    className={cn(
                      'mt-2 max-w-xl text-body',
                      isLast ? 'text-cream-100/70' : 'text-ink-500',
                    )}
                  >
                    {univers.pitch}
                  </p>
                </div>
                {/* Sans page choisie dans l'admin, le pilier mène à la prise de contact. */}
                <ArrowLink
                  to={univers.to ?? '/contact'}
                  tone={isLast ? 'light' : 'dark'}
                  className="justify-self-start sm:justify-self-end"
                >
                  {univers.to
                    ? l({ fr: 'Découvrir', en: 'Discover' })
                    : l({ fr: 'En parler', en: 'Get in touch' })}
                </ArrowLink>
              </article>
            )
          })}
        </div>
      </Container>
    </Section>
  )
}
