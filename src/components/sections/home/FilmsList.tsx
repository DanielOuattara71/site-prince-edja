import { useState } from 'react'
import { EPISODES_XPLORE } from '@/acces/projets'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Stagger } from '@/components/motion/Stagger'
import { FloatingPreview } from '@/components/motion/FloatingPreview'
import { FilmRow } from '@/components/cards/FilmRow'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Button } from '@/components/ui/Button'
import { useLangue } from '@/i18n/contexteLangue'
import { compter, majuscule } from '@/lib/compter'

export function FilmsList() {
  const { l, langue } = useLangue()
  const n = EPISODES_XPLORE.length
  const [activeImage, setActiveImage] = useState<string | null>(null)

  return (
    <Section tone="dark">
      <Container>
        <div className="mb-12 flex flex-col justify-between gap-8 sm:items-end lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="OHENE Prod"
            tone="dark"
            title={
              <>
                {l({ fr: 'Des films qui changent', en: 'Films that change' })}
                <br />
                {l({ fr: 'le regard', en: 'the way we look' })}
                <span aria-hidden className="text-clay-500">
                  .
                </span>
              </>
            }
            lead={l({
              fr: `${majuscule(compter(n, 'fr', 'un épisode', 'épisodes'))} X’PLORE, une caméra à hauteur d’homme : la Côte d’Ivoire révélée aux Ivoiriens et au monde.`,
              en: `${majuscule(compter(n, 'en', 'one X’PLORE episode', 'X’PLORE episodes'))}, a camera at eye level: Côte d’Ivoire revealed to Ivoirians and to the world.`,
            })}
          />
        </div>

        <div onMouseLeave={() => setActiveImage(null)} className="border-b border-cream-100/25">
          <Stagger>
            {EPISODES_XPLORE.map((episode) => (
              <FilmRow
                key={episode.slug}
                numero={episode.numero}
                titre={langue === 'en' && episode.titreEn ? episode.titreEn : episode.titre}
                lieu={episode.lieu}
                pitch={langue === 'en' && episode.pitchEn ? episode.pitchEn : episode.pitch}
                image={episode.image}
                to={`/xplore/${episode.slug}`}
                onEnter={() => setActiveImage(episode.image)}
                onLeave={() => setActiveImage(null)}
              />
            ))}
          </Stagger>
        </div>

        <div className="flex justify-center pt-14">
          <Button to="/taste-and-travel" variant="ghost-light">
            {l({ fr: 'Taste & Travel, le film', en: 'Taste & Travel, the film' })}
          </Button>
        </div>

        <FloatingPreview src={activeImage} />
      </Container>
    </Section>
  )
}
