import { useVerificationAbsence } from '@/api/rafraichissement'
import { FicheSquelette } from '@/components/shop/EtatsBoutique'
import { Link, useParams } from 'react-router'
import { useSeo, useJsonLd } from '@/hooks/useSeo'
import { EPISODES } from '@/acces/projets'
import { libelleTag } from '@/acces/tags'
import { useLangue } from '@/i18n/contexteLangue'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { LazyImage } from '@/components/media/LazyImage'
import { Reveal } from '@/components/motion/Reveal'

/*
 * Sections du gabarit que les données ne portent pas encore : trailer, synopsis long, note
 * d'intention, personnages, making-of, presse, crédits. Elles ne sont plus annoncées sur la page
 * (texte d'atelier, audit V2-03, décision § 8.5) : elles y entreront avec leur contenu.
 */

export default function EpisodeDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const episode = EPISODES.find((item) => item.slug === slug)
  const { t, l, langue } = useLangue()
  const titre = episode
    ? langue === 'en' && episode.titreEn
      ? episode.titreEn
      : episode.titre
    : null
  const pitch = episode
    ? langue === 'en' && episode.pitchEn
      ? episode.pitchEn
      : episode.pitch
    : null

  const enVerification = useVerificationAbsence(!episode, langue)

  useSeo({
    title: episode
      ? `${titre} · ${episode.lieu} · X'PLORE`
      : "Épisode · X'PLORE Côte d’Ivoire",
    description: pitch ?? undefined,
  })

  useJsonLd(
    episode
      ? {
          '@context': 'https://schema.org',
          '@type': 'Movie',
          name: titre ?? '',
          description: pitch ?? '',
          inLanguage: langue,
          genre: l({ fr: 'Documentaire', en: 'Documentary' }),
          contentLocation: { '@type': 'Place', name: episode.lieu },
        }
      : null,
  )

  if (enVerification) return <FicheSquelette />

  if (!episode) {
    return (
      <Section tone="dark" padded={false} className="pt-32 pb-20 lg:pt-44 lg:pb-28">
        <Container className="space-y-4">
          <h1 className="font-display uppercase text-display-lg text-cream-100">
            {l({ fr: 'Épisode introuvable.', en: 'Episode not found.' })}
          </h1>
          <Button to="/xplore" variant="ghost-light">
            {l({ fr: 'Retour à la série', en: 'Back to the series' })}
          </Button>
        </Container>
      </Section>
    )
  }

  return (
    <>
      <Section
        tone="dark"
        padded={false}
        container={false}
        className="relative pt-32 pb-20 lg:pt-44 lg:pb-28"
      >
        <div aria-hidden className="absolute inset-0">
          <ParallaxImage
            src={episode.image}
            alt=""
            priority
            range={5}
            className="absolute inset-0 h-[120%] w-full"
          />
          <div className="overlay-cinema absolute inset-0" />
          <div className="overlay-hero-scrim absolute inset-0" />
        </div>

        <Container className="relative space-y-6">
          <Breadcrumb className="[&_a]:text-cream-100/60 [&_span]:text-cream-100/80" />
          <Eyebrow num={episode.numero} tone="dark">
            Film · {episode.lieu}
          </Eyebrow>
          <h1 className="font-display uppercase text-display-lg text-cream-100">{titre}</h1>
          <p className="max-w-2xl text-body-lg text-cream-100/80">{pitch}</p>
          <p className="label-caps text-cream-100/60">
            {[l({ fr: 'Documentaire', en: 'Documentary' }), episode.tags.annee, libelleTag(episode.tags.pays?.[0])]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </Container>
      </Section>

      {/* Photos d'illustration (1.6.0 § 23.2) : la fiche ne s'affiche qu'avec des images. */}
      {episode.illustrations && episode.illustrations.length > 0 ? (
        <Section tone="light">
          <Container className="space-y-6">
            <div className="space-y-2">
              <Eyebrow>{l({ fr: 'Regards', en: 'Glimpses' })}</Eyebrow>
              <h2 className="font-display uppercase text-heading-md">
                {l({ fr: 'Images du tournage', en: 'Behind the scenes' })}
                <span aria-hidden className="text-clay-500">.</span>
              </h2>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {episode.illustrations.map((illustration, index) => (
                <li key={`${illustration.url}-${index}`}>
                  <LazyImage
                    src={illustration.url}
                    srcSet={
                      illustration.declinaisons.length > 0
                        ? illustration.declinaisons
                            .map((d) => `${d.url} ${d.largeur}w`)
                            .join(', ')
                        : undefined
                    }
                    sizes="(max-width: 768px) 100vw, 33vw"
                    alt={illustration.alt}
                    ratio="4/3"
                  />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* Territoire : la carte dit où le film a été tourné. */}
      <Section tone="light">
        <Container className="space-y-8">
          <div className="space-y-2">
            <Eyebrow>{l({ fr: 'Territoire', en: 'Territory' })}</Eyebrow>
            <h2 className="font-display uppercase text-display-lg">
              {episode.lieu}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
          </div>
          <TerritoireEpisode lieu={episode.lieu} />
        </Container>
      </Section>

      {/* Le guide reste le seul document téléchargeable existant. */}
      {episode.guide && (
        <Section tone="light" className="bg-sand-150">
          <Container>
            <Reveal>
              <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-sand-200 bg-sand-50 p-8 sm:flex-row sm:items-center">
                <div className="space-y-2">
                  <Eyebrow>{l({ fr: 'Carnet', en: 'Notebook' })}</Eyebrow>
                  <h2 className="font-display uppercase text-heading-md">
                    {l({ fr: 'Le guide de l’étape', en: 'The stop guide' })}
                  </h2>
                </div>
                <Button href={episode.guide} external variant="dark">
                  {l({ fr: 'Télécharger le guide', en: 'Download the guide' })}
                </Button>
              </div>
            </Reveal>
          </Container>
        </Section>
      )}

      <Section tone="light">
        <Container className="space-y-8">
          <div className="space-y-2">
            <Eyebrow>{l({ fr: 'Ce projet', en: 'This project' })}</Eyebrow>
            <h2 className="font-display uppercase text-display-lg">
              {l({ fr: 'Le voir, le programmer, le soutenir', en: 'Watch it, schedule it, support it' })}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button to="/contact" variant="primary">
              {l({ fr: 'Programmer le film', en: 'Schedule the film' })}
            </Button>
            <Button
              href="mailto:contact@ohenetour.com?subject=Demande%20de%20dossier%20-%20X'PLORE"
              external
              variant="dark"
            >
              {l({ fr: 'Demander le dossier', en: 'Request the press kit' })}
            </Button>
            <Button to="/contact" variant="ghost-dark">
              {l({ fr: 'Sponsoriser', en: 'Sponsor' })}
            </Button>
            <Button to="/contact" variant="ghost-dark">
              {l({ fr: 'Être informé', en: 'Stay informed' })}
            </Button>
          </div>
        </Container>
      </Section>


      {episode.guide && (
        <p className="sr-only">
          <Link to="/xplore">{t('nav.etiquette')}</Link>
        </p>
      )}
    </>
  )
}

/** Carte miniature du lieu de l'épisode. La carte complète est sur la page X'PLORE. */
function TerritoireEpisode({ lieu }: { lieu: string }) {
  const { l } = useLangue()

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-center">
      <p className="max-w-2xl text-body-lg text-ink-700">
        {l({
          fr: `Contexte culturel, environnemental et historique de ${lieu} : à rédiger avec la maison. La carte interactive de Côte d’Ivoire regroupe les six étapes de la saison.`,
          en: `Cultural, environmental and historical context of ${lieu}: to be written with the house. The interactive map of Côte d'Ivoire gathers the six stops of the season.`,
        })}
      </p>
      <Link
        to="/xplore"
        className="group inline-flex min-h-11 items-center gap-2 text-button font-semibold text-clay-600"
      >
        {l({ fr: 'Voir la carte des étapes', en: 'View the map of stops' })}
      </Link>
    </div>
  )
}
