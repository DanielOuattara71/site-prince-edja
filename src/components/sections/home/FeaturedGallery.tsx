import { useLangue } from '@/i18n/contexteLangue'
import { Link } from 'react-router'
import { galerieAccueil } from '@/acces/accueil'
import { CITATION_PRESSE } from '@/acces/preuves'
import { cn } from '@/lib/cn'
import { Reveal } from '@/components/motion/Reveal'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { LazyImage } from '@/components/media/LazyImage'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Button } from '@/components/ui/Button'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import type { CSSProperties } from 'react'
import type { GalleryItem } from '@/types'

function GalleryCard({
  item,
  seule,
  className,
}: {
  item: GalleryItem
  /** Sur toute la largeur : une photo en hauteur y ferait deux écrans de haut. */
  seule: boolean
  className?: string
}) {
  const [largeur = 1, hauteur = 1] = item.ratio.split('/').map(Number)
  const tropHaute = seule && largeur / hauteur < 1.6
  const classes = cn('group relative block overflow-hidden rounded-md', className)
  const contenu = (
    <>
      {/* Le format de l'admin donne la hauteur ; la plus haute photo d'une rangée décide, et sa
          voisine la remplit : pas de trou dans la grille. */}
      <div
        aria-hidden
        style={{ '--format': item.ratio } as CSSProperties}
        className={cn('aspect-(--format)', tropHaute && 'lg:aspect-16/10')}
      />
      <ParallaxImage
        src={item.src}
        alt={item.alt}
        srcSet={item.srcSet}
        range={item.speed}
        zoomOnHover
        className="absolute! inset-0"
      />
      {item.label && (
        <span className="label-caps absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full bg-night-900/85 px-4 py-2 text-cream-100 backdrop-blur-sm">
          <span aria-hidden className="size-1.5 rounded-full bg-gold-400" />
          {item.label}
        </span>
      )}
    </>
  )
  if (!item.to) return <div className={classes}>{contenu}</div>
  return (
    <Link to={item.to} className={classes}>
      {contenu}
    </Link>
  )
}

/** Colonnes de chaque item de la galerie (6 maximum, sur 12). */
const SPANS_GALERIE = [
  'lg:col-span-7',
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-5',
  'lg:col-span-7',
  'lg:col-span-12',
] as const

export function FeaturedGallery() {
  const { l } = useLangue()
  const galerie = galerieAccueil().slice(0, SPANS_GALERIE.length)
  // Seule sur la dernière rangée, une photo prend toute la largeur.
  const seule = (index: number) => index === galerie.length - 1 && galerie.length % 2 === 0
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

      <div className="mx-auto mt-14 grid max-w-[80rem] gap-6 px-4 sm:px-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div className="grain relative flex h-full flex-col gap-8 overflow-hidden rounded-xl bg-night-900 p-8 text-cream-100 lg:p-10">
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
            <p className="label-caps text-gold-400">
              {l({ fr: 'Revue de presse', en: 'Press review' })}
            </p>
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
        </Reveal>

        {galerie.map((item, index) => (
          <Reveal
            key={`${item.src}-${index}`}
            delay={index % 2 ? 0.08 : 0}
            className={seule(index) ? 'lg:col-span-12' : SPANS_GALERIE[index]}
          >
            <GalleryCard item={item} seule={seule(index)} className="h-full" />
          </Reveal>
        ))}
      </div>

      <Reveal className="relative z-10 mx-auto -mt-14 max-w-[80rem] px-4 sm:px-6">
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
