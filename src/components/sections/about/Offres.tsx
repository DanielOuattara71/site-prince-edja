import { OFFRES } from '@/acces/preuves'
import { useLangue } from '@/i18n/contexteLangue'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'

/** Les huit offres de collaboration du CDC. Libellés du CDC, descriptions à valider. */
export function Offres() {
  const { l, langue } = useLangue()
  if (OFFRES.length === 0) return null
  return (
    <Section tone="light" className="scroll-mt-32 bg-sand-150" id="offres">
      <Container className="space-y-12">
        <div className="space-y-2">
          <Eyebrow>{langue === 'en' ? 'The offers' : l({ fr: 'Les offres', en: 'The offers' })}</Eyebrow>
          <h2 className="font-display uppercase text-display-lg">
            {langue === 'en' ? 'Eight ways to collaborate' : l({ fr: 'Huit façons de collaborer', en: 'Eight ways to work together' })}
            <span aria-hidden className="text-clay-500">
              .
            </span>
          </h2>
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {OFFRES.map((offre) => (
            <li key={offre.titre} className="rounded-xl border border-sand-200 bg-sand-50 p-6">
              <h3 className="font-display uppercase text-heading-sm text-ink-900">{offre.titre}</h3>
              {offre.texte && <p className="mt-2 text-body text-ink-500">{offre.texte}</p>}
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
