import { EPISODES_XPLORE } from '@/acces/projets'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/motion/Reveal'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { TuileAVenir } from '@/components/motifs/TuileAVenir'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { useLangue } from '@/i18n/contexteLangue'

export function FeaturedFilm() {
  const { l, t, langue } = useLangue()
  const featured = EPISODES_XPLORE[0]
  // Aucun épisode attaché : pas de bloc à afficher, mais jamais un crash.
  if (!featured) return null
  const titre = langue === 'en' && featured.titreEn ? featured.titreEn : featured.titre
  const pitch = langue === 'en' && featured.pitchEn ? featured.pitchEn : featured.pitch

  return (
    <Section tone="dark">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-md">
              {featured.image ? (
                <ParallaxImage
                  src={featured.image}
                  alt={l({
                    fr: `Affiche du film ${featured.titre}`,
                    en: `Film poster: ${titre}`,
                  })}
                  ratio="16/9"
                  range={3}
                />
              ) : (
                <div className="aspect-video">
                  <TuileAVenir
                    rang={Number.parseInt(featured.numero, 10) || 0}
                    mention={t('boutique.photoAVenir')}
                  />
                </div>
              )}
              {/* Pas de glyphe de lecture : il n'y a pas de lecteur sur cette page, et
                  un bouton « play » qui ne joue rien est une promesse creuse. */}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="space-y-5">
              <Eyebrow num={featured.numero} tone="dark">
                {l({ fr: 'Film', en: 'Film' })} · {featured.lieu}
              </Eyebrow>
              <h2 className="font-display uppercase text-display-lg">{titre}</h2>
              <p className="text-body-lg text-cream-100/70">{pitch}</p>
              <p className="text-body text-cream-100/60">
                {l({
                  fr: 'Un film nature et mémoire, pensé avec une ambition visuelle internationale.',
                  en: 'A film about nature and memory, conceived with international visual ambition.',
                })}
              </p>
              <Button
                href={`mailto:contact@ohenetour.com?subject=${encodeURIComponent(`Projection · ${titre}`)}`}
                variant="primary"
              >
                {l({
                  fr: 'Être informé de la projection',
                  en: 'Be informed about screenings',
                })}
              </Button>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  )
}
