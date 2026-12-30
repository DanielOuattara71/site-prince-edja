import { useLangue } from '@/i18n/contexteLangue'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { galerieAccueil } from '@/acces/accueil'
import { CITATION_PRESSE } from '@/acces/preuves'
import { cn } from '@/lib/cn'
import { enRangees } from '@/lib/galerie'
import { proportionDe } from '@/lib/images'
import { Reveal } from '@/components/motion/Reveal'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { LazyImage } from '@/components/media/LazyImage'
import { LegendePhoto } from '@/components/media/LegendePhoto'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Button } from '@/components/ui/Button'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import type { CSSProperties } from 'react'
import type { GalleryItem } from '@/types'

/** Une photo entière, son nom dessous et, si elle mène quelque part, une flèche. */
function GalleryCard({
  item,
  proportion,
  part,
}: {
  item: GalleryItem
  proportion: number
  part: number
}) {
  const contenu = (
    <>
      <span
        className="relative block overflow-hidden rounded-md"
        style={{ aspectRatio: proportion }}
      >
        <ParallaxImage
          src={item.src}
          alt={item.alt}
          srcSet={item.srcSet}
          sizes={`(max-width: 639px) 92vw, ${part}vw`}
          range={item.speed}
          zoomOnHover
          className="absolute! inset-0"
          // La marge de l'effet de profondeur rogne les bords : sans effet, la photo reste entière.
          imgClassName={item.speed ? undefined : 'scale-100'}
        />
        {item.label && (
          <span className="label-caps absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full bg-night-900/85 px-4 py-2 text-cream-100 backdrop-blur-sm">
            <span aria-hidden className="size-1.5 rounded-full bg-gold-400" />
            {item.label}
          </span>
        )}
      </span>
      <LegendePhoto titre={item.titre} icone={item.to ? ArrowRight : undefined} />
    </>
  )
  if (!item.to) return <div className="group">{contenu}</div>
  return (
    <Link to={item.to} className="group block">
      {contenu}
    </Link>
  )
}

/** Photos montrées au plus. */
const PHOTOS_MAX = 6

/** Place de la carte de presse dans la première rangée, comme une photo presque carrée. */
const PROPORTION_CARTE = 0.95

/** Citation de presse, au format d'une photo de la galerie. */
function CartePresse() {
  const { l } = useLangue()
  return (
    <div className="grain relative flex flex-1 flex-col gap-8 overflow-hidden rounded-xl bg-night-900 p-8 text-cream-100 lg:p-10">
      {/*
                Motif circulaire fourni, posé en crème très atténuée dans le coin libre
                de la carte. `-z-10` : dans la carte (qui est déjà une pile isolée via
                `grain`), il passe derrière le texte et le grain reste au-dessus.
              */}
      <AfricanPattern
        motif="circulaire-03"
        couleur="var(--color-cream-100)"
        opacite={0.07}
        className="-right-6 -top-6 -z-10 h-28 w-28 lg:h-36 lg:w-36"
      />
      <p className="label-caps text-gold-400">{l({ fr: 'Revue de presse', en: 'Press review' })}</p>
      <blockquote className="flex-1 font-quote italic leading-snug text-heading-sm">
        {CITATION_PRESSE.texte}
      </blockquote>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {CITATION_PRESSE.avatar ? (
            <LazyImage
              src={CITATION_PRESSE.avatar}
              alt={`Logo ou visuel ${CITATION_PRESSE.source}`}
              className="size-12 shrink-0 rounded-full"
            />
          ) : null}
          <div>
            <p className="font-display uppercase text-heading-sm">{CITATION_PRESSE.source}</p>
            <p className="label-caps text-cream-100/60">{CITATION_PRESSE.date}</p>
          </div>
        </div>
        <ArrowLink href={CITATION_PRESSE.url} external tone="light" className="shrink-0">
          {l({ fr: 'Lire', en: 'Read' })}
        </ArrowLink>
      </div>
    </div>
  )
}

export function FeaturedGallery() {
  const { l } = useLangue()
  const rangees = enRangees<{ item?: GalleryItem; proportion: number }>([
    { proportion: PROPORTION_CARTE },
    ...galerieAccueil()
      .slice(0, PHOTOS_MAX)
      .map((item) => ({ item, proportion: proportionDe(item.src) })),
  ])
  return (
    <section aria-label="Galerie" data-curseur="galerie" className="section-y bg-sand-50">
      {/* La galerie est pleine largeur : elle sort du `Container` (max-w-7xl) pour
          gagner le viewport, cadrée par les mêmes marges que les rangées bord à
          bord de la boutique (px-4 sm:px-6). Titre, grille et pastille partagent
          ces marges pour que les bords gauches restent alignés. */}
      <div className="mx-auto max-w-[80rem] px-4 sm:px-6">
        <SectionHeading
          eyebrow={l({ fr: 'Carnet de route', en: 'Travel notebook' })}
          title={
            <>
              {l({ fr: 'Chaque image est une route', en: 'Every image is a road' })}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </>
          }
          lead={l({
            fr: 'Films, bijoux, portraits : un aperçu du voyage en images. Cliquez pour suivre la route.',
            en: 'Films, jewellery, portraits: a glimpse of the journey in pictures. Click to follow the road.',
          })}
        />
      </div>

      <div className="mx-auto mt-14 max-w-[80rem] space-y-10 px-4 sm:px-6 lg:space-y-12">
        {rangees.map(({ photos, somme, largeur }, ligne) => (
          <div
            key={ligne}
            style={{ '--rangee': `${largeur}%` } as CSSProperties}
            // La carte de presse a besoin de largeur : sa rangée ne se forme que sur grand écran.
            className={cn(
              'flex flex-col gap-10 sm:gap-6',
              ligne === 0
                ? 'lg:w-(--rangee) lg:flex-row lg:items-start'
                : 'sm:w-(--rangee) sm:flex-row sm:items-start',
            )}
          >
            {photos.map(({ item, proportion }, rang) => (
              <div
                key={item?.src ?? 'presse'}
                // La part de chaque élément suit sa proportion : les hauteurs tombent égales.
                style={{ flexGrow: proportion * 10, '--format': proportion } as CSSProperties}
                className={cn(
                  ligne === 0 ? 'lg:min-w-0 lg:basis-0' : 'sm:min-w-0 sm:basis-0',
                  !item && 'flex flex-col lg:aspect-(--format)',
                  item && proportion < 1 && 'max-sm:w-4/5 max-sm:self-end',
                )}
              >
                <Reveal delay={rang * 0.08} className={item ? undefined : 'flex flex-1 flex-col'}>
                  {item ? (
                    <GalleryCard
                      item={item}
                      proportion={proportion}
                      part={Math.round((95 * largeur * proportion) / somme / 100)}
                    />
                  ) : (
                    <CartePresse />
                  )}
                </Reveal>
              </div>
            ))}
          </div>
        ))}
      </div>

      <Reveal className="mx-auto mt-14 max-w-[80rem] px-4 sm:px-6">
        <div className="mx-auto flex max-w-xl flex-col items-center justify-between gap-4 rounded-xl bg-sand-100 p-4 pl-8 border border-sand-200 sm:flex-row sm:rounded-full">
          <p className="text-button font-semibold text-ink-900">
            {l({ fr: 'Un projet, une histoire à raconter ?', en: 'A project, a story to tell?' })}
          </p>
          <Button to="/contact" variant="primary" magnetic={false}>
            Parlons-en
          </Button>
        </div>
      </Reveal>
    </section>
  )
}
