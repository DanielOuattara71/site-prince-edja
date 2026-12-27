import { useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { EPISODES_XPLORE } from '@/acces/projets'
import { Section } from '@/components/layout/Section'
import { Stagger } from '@/components/motion/Stagger'
import { ImageSite } from '@/components/media/ImageSite'
import { FondMotif } from '@/components/motifs/FondMotif'
import { FilmRow } from '@/components/cards/FilmRow'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { useLangue } from '@/i18n/contexteLangue'
import { cn } from '@/lib/cn'
import { compter, majuscule } from '@/lib/compter'
import { largeurTitre } from '@/lib/titre-plein'
import { depuisCarte } from '@/lib/trajets-rideau'

/**
 * Les films, sur un écran d'ordinateur : la liste à gauche, et à droite la grande photo du film
 * survolé ou choisi au clavier. Sur téléphone, chaque film porte sa propre photo (`FilmRow`).
 */
export function FilmsList() {
  const { l, langue } = useLangue()
  const n = EPISODES_XPLORE.length
  const [choisi, setChoisi] = useState<string | null>(null)
  const [chargees, setChargees] = useState<readonly string[]>([])
  const [precedent, setPrecedent] = useState<string | null>(null)

  const films = EPISODES_XPLORE.map((film) => ({
    slug: film.slug,
    numero: film.numero,
    titre: langue === 'en' && film.titreEn ? film.titreEn : film.titre,
    pitch: langue === 'en' && film.pitchEn ? film.pitchEn : film.pitch,
    lieu: film.lieu,
    image: film.image,
    to: `/xplore/${film.slug}`,
  }))
  const actif =
    films.find((film) => film.slug === choisi) ?? films.find((film) => film.image) ?? films[0]
  if (!actif) return null

  // Tant que la photo choisie n'est pas arrivée, la précédente reste : jamais de cadre vide.
  const prete = (film: (typeof films)[number]) => !film.image || chargees.includes(film.slug)
  const visible = prete(actif) ? actif.slug : (precedent ?? actif.slug)
  const choisir = (slug: string) => {
    if (slug === actif.slug) return
    setPrecedent(visible)
    setChoisi(slug)
  }

  const titre = [
    l({ fr: 'Des films qui changent', en: 'Films that change' }),
    l({ fr: 'le regard', en: 'the way we look' }),
  ]

  return (
    <Section tone="dark" padded={false} container={false} className="lg:grid lg:grid-cols-2">
      <div className="marge-large py-20 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pt-24 lg:pb-14 lg:pr-12">
        <div className="space-y-5">
          <Eyebrow tone="dark">OHENE Prod</Eyebrow>
          {/* Deux lignes sur ordinateur : la plus longue remplit la colonne. */}
          <div
            className="titre-ajuste [--largeur:1] lg:[--largeur:var(--ligne)]"
            style={
              {
                '--ligne': Math.max(...titre.map((ligne) => largeurTitre(ligne, true))),
              } as CSSProperties
            }
          >
            <h2 className="font-display uppercase">
              {titre[0]}
              <br />
              {titre[1]}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
          </div>
          <p className="max-w-2xl text-body-lg text-cream-100/70">
            {l({
              fr: `${majuscule(compter(n, 'fr', 'un épisode', 'épisodes'))} X’PLORE, une caméra à hauteur d’homme : la Côte d’Ivoire révélée aux Ivoiriens et au monde.`,
              en: `${majuscule(compter(n, 'en', 'one X’PLORE episode', 'X’PLORE episodes'))}, a camera at eye level: Côte d’Ivoire revealed to Ivoirians and to the world.`,
            })}
          </p>
        </div>

        <Stagger className="mt-12 border-b border-cream-100/25 lg:mt-8">
          {films.map(({ slug, ...film }) => (
            <FilmRow
              key={slug}
              {...film}
              actif={slug === actif.slug}
              onChoisir={() => choisir(slug)}
            />
          ))}
        </Stagger>

        <div className="flex justify-center pt-14 lg:justify-start lg:pt-8">
          <Button to="/taste-and-travel" variant="ghost-light">
            {l({ fr: 'Taste & Travel, le film', en: 'Taste & Travel, the film' })}
          </Button>
        </div>
      </div>

      {/* La liste dit déjà tout : la photo est un raccourci pour la souris. */}
      <Link
        to={actif.to}
        state={depuisCarte('episode')}
        aria-hidden
        tabIndex={-1}
        data-rond={l({ fr: 'Voir', en: 'View' })}
        className="relative hidden flex-col justify-end overflow-clip lg:flex"
      >
        {films.map((film) => {
          // Une photo se charge quand son film est choisi, puis reste.
          const montee = film.slug === actif.slug || film.slug === visible || prete(film)
          const arrivee = () =>
            setChargees((deja) => (deja.includes(film.slug) ? deja : [...deja, film.slug]))
          return (
            <span
              key={film.slug}
              className={cn(
                'absolute inset-0 transition-opacity duration-(--d-reveal) ease-expo motion-reduce:transition-none',
                film.slug === visible ? 'opacity-100' : 'opacity-0',
              )}
            >
              {!film.image ? (
                <FondMotif numero={film.numero} />
              ) : montee ? (
                <ImageSite
                  src={film.image}
                  alt=""
                  sizes="50vw"
                  loading="lazy"
                  decoding="async"
                  onLoad={arrivee}
                  onError={arrivee}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </span>
          )
        })}
        {/* Le texte suit le bas de l'écran tant que la photo est plus haute que lui. */}
        <span className="sticky bottom-0 flex h-72 flex-col justify-end gap-2 bg-linear-to-t from-night-900/90 via-night-900/60 via-45% to-transparent p-9">
          <span className="label-caps text-cream-100">{actif.lieu}</span>
          <span className="max-w-md text-body-lg text-cream-100">{actif.pitch}</span>
        </span>
      </Link>
    </Section>
  )
}
