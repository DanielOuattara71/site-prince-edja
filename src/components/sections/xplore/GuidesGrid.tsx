import { EPISODES_XPLORE as EPISODES_BUILD } from '@/acces/projets'
import { useProjets } from '@/api/useProjets'
import type { Episode } from '@/types'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/motion/Reveal'
import { PdfCard } from '@/components/ui/PdfCard'
import { useLangue } from '@/i18n/contexteLangue'

export function GuidesGrid() {
  // Les guides viennent de l'admin : sans aucun PDF livré, pas de titre au-dessus du vide.
  // Le contrôle reste sur les données du build pour ne monter aucun hook inutile.
  if (EPISODES_BUILD.every((episode) => !episode.guide)) return null
  return <GuidesGridContenu />
}

function GuidesGridContenu() {
  const { EPISODES_XPLORE } = useProjets()
  const guides = EPISODES_XPLORE.filter((episode) => episode.guide)
  if (guides.length === 0) return null
  return <GuidesGridCorps guides={guides} />
}

function GuidesGridCorps({ guides }: { guides: Episode[] }) {
  const { l } = useLangue()

  return (
    <section
      aria-label={l({
        fr: 'Guides de voyage téléchargeables',
        en: 'Downloadable travel guides',
      })}
      className="section-y bg-sand-100"
    >
      <Container>
        <Reveal className="mb-12 max-w-2xl space-y-5">
          <p className="label-caps text-clay-600">
            {l({ fr: 'Préparer le voyage', en: 'Prepare your trip' })}
          </p>
          <h2 className="font-display uppercase text-display-lg text-ink-900">
            {l({ fr: 'Télécharger nos guides', en: 'Download our guides' })}
            <span aria-hidden className="text-clay-500">
              .
            </span>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((episode) => (
              <PdfCard key={episode.slug} titre={episode.lieu} href={episode.guide!} />
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
