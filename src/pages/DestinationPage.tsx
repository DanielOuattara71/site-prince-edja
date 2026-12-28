import { useVerificationAbsence } from '@/api/rafraichissement'
import { FicheSquelette } from '@/components/shop/EtatsBoutique'
import { Link, useParams } from 'react-router'
import { DESTINATIONS, EPISODES } from '@/acces/projets'
import { BIJOUX } from '@/acces/boutique'
import { useSeo } from '@/hooks/useSeo'

import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { useLangue } from '@/i18n/contexteLangue'
import { apres } from '@/acces/ordre'
import { txt } from '@/lib/texteLangue'
import { HerosFilm } from '@/components/xplore/HerosFilm'
import { Suivant } from '@/components/xplore/Suivant'
import { Territoire } from '@/components/xplore/Territoire'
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

  // Une étape sans film n'a pas de fiche : elle n'est jamais proposée.
  const suivante = apres(
    DESTINATIONS.filter((etape) => EPISODES.some((e) => e.slug === etape.episodeSlug)),
    destination.slug,
  )
  const filmSuivant = EPISODES.find((e) => e.slug === suivante?.episodeSlug)

  /** Passerelle vers le Shop : les pièces dont le thème rejoint celui de l'épisode. */
  const produitsLies = BIJOUX.filter(
    (bijou) =>
      episode.tags.theme?.some((theme) => bijou.culture.includes(theme)) ||
      bijou.tags.theme?.some((theme) => episode.tags.theme?.includes(theme)),
  ).slice(0, 3)

  return (
    <>
      <HerosFilm
        image={destination.image ?? episode.image}
        numero={episode.numero}
        surtitre={`${l({ fr: 'Étape', en: 'Stop' })} ${destination.nom}`}
        titre={destination.nom}
      >
        <p className="max-w-2xl text-body-lg text-cream-100 lg:col-span-6">
          {txt(episode, 'pitch', langue)}
        </p>
        <div className="flex flex-wrap gap-3 lg:col-span-5 lg:col-start-8 lg:justify-end">
          <Button to={`/xplore/${episode.slug}`} variant="primary">
            {l({ fr: 'Voir le film', en: 'View the film' })}
          </Button>
          {destination.guide && (
            <Button href={destination.guide} external variant="ghost-light">
              {l({ fr: 'Télécharger le guide', en: 'Download the guide' })}
            </Button>
          )}
        </div>
      </HerosFilm>

      <Territoire
        surtitre={`Film ${episode.numero}`}
        titre={txt(episode, 'titre', langue)}
        etape={destination}
      />

      {/* Section « Le lieu » (photos, histoire du lieu, personnages, carnet de route,
          bonnes adresses) : retirée tant qu'aucune n'a de contenu. Une liste de cadres
          « à fournir » était un texte d'atelier (audit V2-03, décision § 8.5). */}

      {produitsLies.length > 0 && (
        <Section tone="light">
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

      {suivante && filmSuivant ? (
        <Suivant
          to={`/destinations/${suivante.slug}`}
          surtitre={l({ fr: 'Étape suivante', en: 'Next stop' })}
          titre={suivante.nom}
          image={filmSuivant.image}
          numero={filmSuivant.numero}
        />
      ) : null}
    </>
  )
}
