import { useSeo } from '@/hooks/useSeo'
import { useLangue } from '@/i18n/contexteLangue'
import { compter, majuscule } from '@/lib/compter'
import { lazy, Suspense } from 'react'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { AlbumScroll } from '@/components/sections/xplore/AlbumScroll'
import { FeaturedFilm } from '@/components/sections/xplore/FeaturedFilm'
import { GuidesGrid } from '@/components/sections/xplore/GuidesGrid'
import { DESTINATIONS, EPISODES_XPLORE, PROJETS, visuelDuProjet } from '@/acces/projets'
import { VISUEL_COUVERTURE_PROJET } from '@/lib/visuels'

// Leaflet (~40 Ko + sa feuille de style) n'est chargé que sur cette page : la carte
// n'existe nulle part ailleurs, le reste du site ne paie rien.
const CarteParcours = lazy(() =>
  import('@/components/xplore/CarteParcours').then((m) => ({ default: m.CarteParcours })),
)

/** Majuscule et espace insécable : le titre plein écran ne coupe qu'entre deux phrases. */
const enTitre = (texte: string) => majuscule(texte).replaceAll(' ', '\u00a0')

export default function XplorePage() {
  const { l, langue } = useLangue()
  const PROJET_XPLORE = PROJETS.find((projet) => projet.slug === 'xplore-cote-divoire')
  const couverture =
    PROJET_XPLORE?.bandeau ||
    (PROJET_XPLORE && visuelDuProjet(PROJET_XPLORE)) ||
    VISUEL_COUVERTURE_PROJET
  // Les nombres écrits suivent l'admin : un septième film ne rend pas la page fausse.
  const films = EPISODES_XPLORE.length
  const etapes = DESTINATIONS.length
  useSeo({
    title: "X'PLORE Côte d'Ivoire · Prince Edja",
    description: l({
      fr: `Série documentaire : ${compter(films, 'fr', 'une route', 'routes')}, ${compter(films, 'fr', 'une histoire', 'histoires')}, une caméra à hauteur d’homme pour révéler la Côte d’Ivoire aux Ivoiriens et au monde.`,
      en: `Documentary series: ${compter(films, 'en', 'one route', 'routes')}, ${compter(films, 'en', 'one story', 'stories')}, a camera at eye level revealing Côte d’Ivoire to Ivoirians and to the world.`,
    }),
  })

  return (
    <>
      <Section tone="dark" container={false} padded={false} className="pt-28 lg:pt-36">
        <div className="marge-large pb-12 lg:pb-16">
          <Eyebrow tone="dark" className="mb-3">
            {l({ fr: 'Série documentaire · Saison 1', en: 'Documentary series · Season 1' })}
          </Eyebrow>
          <TitrePlein
            texte={l({
              fr: `${enTitre(compter(films, 'fr', 'une route', 'routes'))}. ${enTitre(compter(films, 'fr', 'une histoire', 'histoires'))}`,
              en: `${enTitre(compter(films, 'en', 'one route', 'routes'))}. ${enTitre(compter(films, 'en', 'one story', 'stories'))}`,
            })}
            uneLigne="ordinateur"
            point
            className="text-cream-100"
          />
          <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-5">
            <Reveal delay={0.1} className="lg:col-span-6">
              <blockquote className="border-l-2 border-gold-400 pl-6 font-quote italic leading-snug text-heading-sm text-cream-100 sm:text-heading-md">
                {l({
                  fr: '« On protège ce que l’on a vu. X’PLORE montre avant de convaincre. »',
                  en: '“We protect what we have seen. X’PLORE shows before it persuades.”',
                })}
              </blockquote>
            </Reveal>
            <Reveal delay={0.18} className="lg:col-span-5 lg:col-start-8">
              <p className="max-w-2xl text-body-lg text-cream-100/80">
                {l({
                  fr: 'La nature, la mémoire, les lieux et celles et ceux qui leur donnent un sens. Chaque épisode de 26 minutes prend la route et revient avec un récit de cinéma.',
                  en: 'Nature, memory, places and those who give them meaning. Each 26-minute episode hits the road and comes back with a cinematic story.',
                })}
              </p>
            </Reveal>
          </div>
        </div>

        <div className="relative">
          <ParallaxImage
            src={couverture}
            alt={
              langue === 'en' && PROJET_XPLORE?.titreEn
                ? PROJET_XPLORE.titreEn
                : (PROJET_XPLORE?.titre ?? "X'PLORE Côte d'Ivoire")
            }
            range={0}
            className="h-[70svh] lg:h-svh"
            // Une affiche envoyée dans l'admin peut porter un texte : ni zoom ni parallaxe.
            imgClassName="scale-100"
          />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-night-900/90 to-transparent" />
          <span className="label-caps absolute bottom-5 left-5 z-10 flex items-center gap-2 rounded-full bg-night-900/85 px-4 py-2 text-cream-100 backdrop-blur-sm lg:bottom-8 lg:left-10">
            <span aria-hidden className="size-1.5 rounded-full bg-gold-400" />
            {l({
              fr: `Saison 1 · ${majuscule(compter(films, 'fr', 'un épisode', 'épisodes'))} de 26 minutes`,
              en: `Season 1 · ${majuscule(compter(films, 'en', 'one 26-minute episode', '26-minute episodes'))}`,
            })}
          </span>
        </div>
      </Section>

      <Section id="carte" tone="light" container={false} className="marge-large bg-sand-150">
        <div className="mb-10 grid gap-5 lg:mb-14 lg:grid-cols-12 lg:items-end">
          <div className="space-y-2 lg:col-span-8">
            <Eyebrow>{l({ fr: 'La carte', en: 'The map' })}</Eyebrow>
            <h2 className="font-display uppercase text-display-lg">
              {l({
                fr: `${majuscule(compter(etapes, 'fr', 'une étape', 'étapes'))}, une saison`,
                en: `${majuscule(compter(etapes, 'en', 'one stop', 'stops'))}, one season`,
              })}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
          </div>
          <p className="max-w-2xl text-body text-ink-500 lg:col-span-4">
            {l({
              fr: `Les ${compter(etapes, 'fr', 'étapes', 'étapes')} de la saison, sur la carte de la Côte d'Ivoire. Cliquez sur une étape pour ouvrir sa fiche. Les saisons suivantes s'ajouteront au même réseau.`,
              en: `The ${compter(etapes, 'en', 'stops', 'stops')} of the season, on the map of Côte d'Ivoire. Click a stop to open its page. Future seasons will join the same network.`,
            })}
          </p>
        </div>
        <Suspense
          fallback={
            <div aria-hidden className="carte-parcours relative rounded-md bg-sand-100">
              <div className="cadre-carte" />
            </div>
          }
        >
          <CarteParcours etapes={DESTINATIONS} />
        </Suspense>
      </Section>

      <AlbumScroll />

      <FeaturedFilm />
      <GuidesGrid />
    </>
  )
}
