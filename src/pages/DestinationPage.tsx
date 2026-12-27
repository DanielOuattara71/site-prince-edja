import { useVerificationAbsence } from '@/api/rafraichissement'
import { ImageSite } from '@/components/media/ImageSite'
import { FicheSquelette } from '@/components/shop/EtatsBoutique'
import { Link, useParams } from 'react-router'
import { DESTINATIONS, EPISODES } from '@/acces/projets'
import { BIJOUX } from '@/acces/boutique'
import { useSeo } from '@/hooks/useSeo'

import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { useLangue } from '@/i18n/contexteLangue'
import { nomBijou } from '@/acces/boutique'
import { LazyImage } from '@/components/media/LazyImage'
import { depuisCarte } from '@/lib/trajets-rideau'

/** Ce que la page destination doit porter et que les données n'ont pas encore. */
export default function DestinationPage() {
  const { slug } = useParams<{ slug: string }>()
  const { l, langue } = useLangue()

  const destination = DESTINATIONS.find((item) => item.slug === slug)
  const episode = EPISODES.find((item) => item.slug === destination?.episodeSlug)

  const enVerification = useVerificationAbsence(!destination, langue)

  useSeo({
    title: destination ? `${destination.nom} · X'PLORE Côte d'Ivoire` : "Destination · X'PLORE",
    description:
      destination && episode
        ? langue === 'en' && episode.pitchEn
          ? episode.pitchEn
          : episode.pitch
        : undefined,
    indexable: Boolean(episode),
  })

  if (enVerification) return <FicheSquelette />

  if (!destination || !episode) {
    return (
      <Section tone="light" padded={false} className="pt-32 pb-20 lg:pt-44 lg:pb-28">
        <Container className="space-y-4">
          <h1 className="font-display uppercase text-display-lg">
            {l({ fr: 'Destination introuvable.', en: 'Destination not found.' })}
          </h1>
          <Button to="/xplore" variant="dark">
            {l({ fr: 'Retour à la série', en: 'Back to the series' })}
          </Button>
        </Container>
      </Section>
    )
  }

  /** Passerelle vers le Shop : les pièces dont le thème rejoint celui de l'épisode. */
  const produitsLies = BIJOUX.filter(
    (bijou) =>
      episode.tags.theme?.some((theme) => bijou.culture.includes(theme)) ||
      bijou.tags.theme?.some((theme) => episode.tags.theme?.includes(theme)),
  ).slice(0, 3)

  return (
    <>
      <Section
        tone="dark"
        padded={false}
        container={false}
        className="relative pt-32 pb-20 lg:pt-44 lg:pb-28"
      >
        <div aria-hidden className="absolute inset-0">
          <ImageSite
            src={episode.image}
            sizes="100vw"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="overlay-cinema absolute inset-0" />
          <div className="overlay-hero-scrim absolute inset-0" />
        </div>
        <Container className="relative space-y-6">
          <Breadcrumb className="[&_a]:text-cream-100/60 [&_span]:text-cream-100/80" />
          <Eyebrow num={episode.numero} tone="dark">
            {l({ fr: 'Étape', en: 'Stop' })} {destination.nom}
          </Eyebrow>
          <h1 className="font-display uppercase text-display-lg text-cream-100">
            {destination.nom}
          </h1>
          <p className="max-w-2xl text-body-lg text-cream-100/80">
            {langue === 'en' && episode.pitchEn ? episode.pitchEn : episode.pitch}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button to={`/xplore/${episode.slug}`} variant="primary">
              {l({ fr: 'Voir le film', en: 'View the film' })}
            </Button>
            {destination.guide && (
              <Button href={destination.guide} external variant="ghost-light">
                {l({ fr: 'Télécharger le guide', en: 'Download the guide' })}
              </Button>
            )}
          </div>
        </Container>
      </Section>

      {/* Section « Le lieu » (photos, histoire du lieu, personnages, carnet de route,
          bonnes adresses) : retirée tant qu'aucune n'a de contenu. Une liste de cadres
          « à fournir » était un texte d'atelier (audit V2-03, décision § 8.5). */}

      {produitsLies.length > 0 && (
        <Section tone="light" className="bg-sand-150">
          <Container className="space-y-10">
            <div className="space-y-2">
              <Eyebrow>{l({ fr: 'Passerelle', en: 'Related objects' })}</Eyebrow>
              <h2 className="font-display uppercase text-display-lg">
                {l({ fr: 'Objets liés à l’étape', en: 'Objects linked to this stop' })}
                <span aria-hidden className="text-clay-500">
                  .
                </span>
              </h2>
            </div>
            <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {produitsLies.map((bijou) => (
                <li key={bijou.slug}>
                  <Link
                    to={`/boutique/${bijou.slug}`}
                    state={depuisCarte('bijou')}
                    className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600"
                  >
                    <LazyImage
                      src={bijou.image}
                      alt={nomBijou(bijou, langue)}
                      ratio="4/5"
                      className="overflow-hidden rounded-md bg-sand-200"
                    />
                    <p className="mt-3 px-3 font-display text-caption uppercase leading-none tracking-[0.18em] text-ink-900">
                      {nomBijou(bijou, langue)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

    </>
  )
}
