import { Link } from 'react-router'
import { ARTICLES } from '@/acces/journal'
import { EPISODES_XPLORE } from '@/acces/projets'
import { useLangue } from '@/i18n/contexteLangue'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { TuileAVenir } from '@/components/motifs/TuileAVenir'
import { LazyImage } from '@/components/media/LazyImage'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { depuisCarte } from '@/lib/trajets-rideau'

/**
 * À la une de la page d'accueil.
 *
 * Le contenu n'est pas saisi ici : le bloc lit le dernier article publié, et se replie
 * sur le premier film de la série si aucun article ne l'est encore. Il reste donc
 * administrable depuis les panneaux Articles et Épisodes, sans écran de plus.
 */
export function ALaUne() {
  const { t, l } = useLangue()

  const article = ARTICLES.find((entree) => entree.statut === 'publié')
  const film = EPISODES_XPLORE[0]

  if (!article && !film) return null

  const une = article
    ? {
        etiquette: t('alaune.article'),
        titre: article.titre,
        chapo: article.extrait,
        image: article.image,
        to: `/journal/${article.slug}`,
      }
    : {
        etiquette: t('alaune.film'),
        titre: film.titre,
        chapo: film.pitch,
        image: film.image,
        to: `/xplore/${film.slug}`,
      }

  return (
    <Section tone="light" className="bg-sand-150">
      <Container>
        <Reveal>
          <Link
            to={une.to}
            state={depuisCarte(article ? 'article' : 'episode')}
            className="group grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-16 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600"
          >
            <div
              data-rond={article ? l({ fr: 'Lire', en: 'Read' }) : undefined}
              className="lg:col-span-7"
            >
              {une.image ? (
                <LazyImage
                  src={une.image}
                  alt={une.titre}
                  ratio="16/10"
                  className="overflow-hidden rounded-md bg-sand-200"
                />
              ) : (
                <div className="aspect-16/10 overflow-hidden rounded-md">
                  <TuileAVenir rang={0} mention={t('boutique.photoAVenir')} />
                </div>
              )}
            </div>

            <div className="space-y-5 lg:col-span-5">
              <Eyebrow>{une.etiquette}</Eyebrow>
              <h2 className="font-display uppercase text-display-lg">{une.titre}</h2>
              <p className="max-w-xl text-body-lg text-ink-700">{une.chapo}</p>
              <span className="text-button font-semibold text-clay-600">
                {l({ fr: 'Voir', en: 'View' })}
              </span>
            </div>
          </Link>
        </Reveal>
      </Container>
    </Section>
  )
}
