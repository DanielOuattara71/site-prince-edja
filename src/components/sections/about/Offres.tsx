import { OFFRES } from '@/acces/preuves'
import { useLangue } from '@/i18n/contexteLangue'
import { compter, majuscule } from '@/lib/compter'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { Eyebrow } from '@/components/ui/Eyebrow'

/**
 * Les offres de collaboration, dans l'ordre de l'admin : une liste de sommaire, avec le texte de
 * l'offre dès qu'il existe.
 */
export function Offres() {
  const { l } = useLangue()
  if (OFFRES.length === 0) return null
  return (
    <Section
      tone="light"
      container={false}
      className="marge-large scroll-mt-32 bg-sand-150"
      id="offres"
    >
      <div className="grid gap-x-5 gap-y-10 lg:grid-cols-12">
        <div className="space-y-2 lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <Eyebrow>{l({ fr: 'Les offres', en: 'The offers' })}</Eyebrow>
          <h2 className="titre-cedille font-display uppercase text-balance text-display-lg">
            {l({
              fr: `${majuscule(compter(OFFRES.length, 'fr', 'une façon', 'façons'))} de collaborer`,
              en: `${majuscule(compter(OFFRES.length, 'en', 'one way', 'ways'))} to collaborate`,
            })}
            <span aria-hidden className="text-clay-500">
              .
            </span>
          </h2>
        </div>

        <ol className="border-b border-sand-300 lg:col-span-6 lg:col-start-7">
          {OFFRES.map((offre, rang) => (
            <li key={offre.titre} className="border-t border-sand-300 py-5 lg:py-6">
              <Reveal y={16}>
                <div className="grid grid-cols-[3rem_1fr] items-baseline lg:grid-cols-[5rem_1fr]">
                  <span aria-hidden className="font-display text-heading-sm text-clay-600 tnum">
                    {String(rang + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-display uppercase text-heading-md text-ink-900">
                      {offre.titre}
                    </h3>
                    {offre.texte && (
                      <p className="mt-2 max-w-xl text-body text-ink-700">{offre.texte}</p>
                    )}
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
