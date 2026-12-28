import { useVerificationAbsence } from '@/api/rafraichissement'
import { FicheSquelette } from '@/components/shop/EtatsBoutique'
import { Link, useParams } from 'react-router'
import { useSeo, useJsonLd } from '@/hooks/useSeo'
import { DESTINATIONS, EPISODES, EPISODES_XPLORE } from '@/acces/projets'
import { libelleTag } from '@/acces/tags'
import { useLangue } from '@/i18n/contexteLangue'
import { apres, parNumero } from '@/acces/ordre'
import { txt } from '@/lib/texteLangue'
import { HerosFilm } from '@/components/xplore/HerosFilm'
import { Suivant } from '@/components/xplore/Suivant'
import { Territoire } from '@/components/xplore/Territoire'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { LazyImage } from '@/components/media/LazyImage'
import { Reveal } from '@/components/motion/Reveal'
import { TextesLongs } from '@/components/sections/TextesLongs'
import type { CleTexteEpisode } from '@/types'

/** Textes longs de la fiche : chacun n'apparaît que rempli dans l'admin (règle § 8.5). */
const TITRES_TEXTES: Record<CleTexteEpisode, { fr: string; en: string }> = {
  synopsisLong: { fr: 'Synopsis', en: 'Synopsis' },
  noteIntention: { fr: 'Note d’intention', en: 'Director’s note' },
  personnages: { fr: 'Personnages', en: 'Characters' },
  makingOf: { fr: 'Making-of', en: 'Making of' },
  presse: { fr: 'Presse', en: 'Press' },
  credits: { fr: 'Crédits', en: 'Credits' },
}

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
      : l({ fr: "Épisode · X'PLORE Côte d’Ivoire", en: "Episode · X'PLORE Côte d’Ivoire" }),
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

  const suivant = apres(parNumero(EPISODES_XPLORE), episode?.slug)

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
      <HerosFilm
        image={episode.image}
        numero={episode.numero}
        surtitre={`Film · ${episode.lieu}`}
        titre={titre ?? episode.titre}
      >
        <p className="max-w-2xl text-body-lg text-cream-100 lg:col-span-6">{pitch}</p>
        <p className="label-caps text-cream-100/90 lg:col-span-4 lg:col-start-9 lg:text-right">
          {[
            l({ fr: 'Documentaire', en: 'Documentary' }),
            episode.duree ? `${episode.duree} min` : null,
            episode.tags.annee,
            libelleTag(episode.tags.pays?.[0]),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </HerosFilm>

      <TextesLongs
        blocs={(episode.textes ?? []).map(({ cle, texte }) => ({
          titre: l(TITRES_TEXTES[cle]),
          contenu: texte,
        }))}
      >
        {episode.bandeAnnonce ? (
          <Button href={episode.bandeAnnonce} external variant="dark">
            {l({ fr: 'Voir la bande-annonce', en: 'Watch the trailer' })}
          </Button>
        ) : null}
      </TextesLongs>

      {/* Photos d'illustration (1.6.0 § 23.2) : la fiche ne s'affiche qu'avec des images. */}
      {episode.illustrations && episode.illustrations.length > 0 ? (
        <Section tone="light">
          <Container className="space-y-6">
            <div className="space-y-2">
              <Eyebrow>{l({ fr: 'Regards', en: 'Glimpses' })}</Eyebrow>
              <h2 className="font-display uppercase text-heading-md">
                {l({ fr: 'Images du tournage', en: 'Behind the scenes' })}
                <span aria-hidden className="text-clay-500">
                  .
                </span>
              </h2>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {episode.illustrations.map((illustration, index) => (
                <li key={`${illustration.url}-${index}`}>
                  <LazyImage
                    src={illustration.url}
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
      <Territoire
        surtitre={l({ fr: 'Territoire', en: 'Territory' })}
        titre={episode.lieu}
        etape={DESTINATIONS.find((etape) => etape.episodeSlug === episode.slug)}
      />

      {/* Le guide reste le seul document téléchargeable existant. */}
      {episode.guide && (
        <Section tone="light">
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

      <Section tone="light" container={false} className="marge-large">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-5">
          <div className="space-y-2 lg:col-span-7">
            <Eyebrow>{l({ fr: 'Ce projet', en: 'This project' })}</Eyebrow>
            <h2 className="font-display uppercase text-balance text-display-lg">
              {l({
                fr: 'Le voir, le programmer, le soutenir',
                en: 'Watch it, schedule it, support it',
              })}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:col-start-9">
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
        </div>
      </Section>

      {suivant ? (
        <Suivant
          to={`/xplore/${suivant.slug}`}
          surtitre={l({ fr: 'Film suivant', en: 'Next film' })}
          titre={txt(suivant, 'titre', langue)}
          image={suivant.image}
          numero={suivant.numero}
        />
      ) : null}

      {episode.guide && (
        <p className="sr-only">
          <Link to="/xplore">{t('nav.etiquette')}</Link>
        </p>
      )}
    </>
  )
}
