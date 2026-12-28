import { txt } from '@/lib/texteLangue'
import { ImageSite } from '@/components/media/ImageSite'
import { useLangue } from '@/i18n/contexteLangue'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'motion/react'
import type { Distinction } from '@/types'
import { DISTINCTIONS } from '@/acces/preuves'
import { DUR, EASE_EXPO } from '@/lib/motion'
import { cn } from '@/lib/cn'
import { AfricanPattern, type MotifAfricain } from '@/components/motifs/AfricanPattern'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Reveal } from '@/components/motion/Reveal'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { usePiegeFocus } from '@/hooks/usePiegeFocus'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const DECORS: { fond: string; motif: MotifAfricain }[] = [
  { fond: 'bg-clay-700', motif: 'symetrique-04' },
  { fond: 'bg-forest-900', motif: 'circulaire-03' },
  { fond: 'bg-ink-700', motif: 'lineaire-05' },
  { fond: 'bg-night-900', motif: 'spiral-02' },
]

/** Sans photo, la distinction reste lisible en entier : l'année en grand, sur un motif. */
function CarteSansPhoto({ d, rang }: { d: Distinction; rang: number }) {
  const { l, langue } = useLangue()
  const { fond, motif } = DECORS[rang % DECORS.length]!
  return (
    <article
      className={cn(
        'relative isolate flex h-full min-h-112 flex-col overflow-hidden p-6 text-cream-100 lg:p-7',
        fond,
      )}
    >
      <AfricanPattern
        motif={motif}
        couleur="currentColor"
        opacite={0.13}
        className="-right-14 -top-6 -z-10 size-60"
      />
      <p className="font-display text-display-lg tnum">{d.annee}</p>
      <div className="mt-auto pt-10">
        <p className="label-caps flex items-center gap-2">
          <span aria-hidden className="size-1.5 rounded-full bg-gold-400" />
          {d.delivreePar ?? 'Distinction'}
        </p>
        <h3 className="mt-3 font-display uppercase text-balance text-heading-sm">
          {txt(d, 'titre', langue)}
        </h3>
        <p className="mt-3 text-body">{txt(d, 'description', langue)}</p>
        {d.url && (
          <a
            href={d.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex min-h-11 items-center text-caption font-semibold underline-offset-4 hover:underline"
          >
            {l({ fr: 'Voir la source →', en: 'See the source →' })}
          </a>
        )}
      </div>
    </article>
  )
}

function Card({ d, rang }: { d: Distinction; rang: number }) {
  return d.image && !d.image.includes('placeholder') ? (
    <CarteAvecPhoto d={d} />
  ) : (
    <CarteSansPhoto d={d} rang={rang} />
  )
}

function CarteAvecPhoto({ d }: { d: Distinction }) {
  const { l, langue } = useLangue()
  const [open, setOpen] = useState(false)
  return (
    <article className="group relative h-full overflow-hidden rounded-md border border-sand-200/70 bg-sand-50">
      {/*
        L'image occupe toute la carte ; le titre reste lisible au repos, la description
        et la source viennent au survol, sous un voile encre.
      */}
      <div className="relative aspect-[4/5] max-h-[70vh] overflow-hidden bg-sand-100">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-full w-full"
          aria-label={l({
            fr: `Agrandir ${txt(d, 'titre', langue)} en plein écran`,
            en: `View ${txt(d, 'titre', langue)} full screen`,
          })}
        >
          <ImageSite
            src={d.image}
            alt={txt(d, 'titre', langue)}
            loading="lazy"
            decoding="async"
            sizes="(max-width: 640px) 88vw, 560px"
            className="h-full w-full object-cover transition duration-(--d-reveal) ease-expo group-hover:scale-[1.03] group-focus-within:scale-[1.03]"
          />
        </button>

        <span className="label-caps pointer-events-none absolute left-4 top-4 rounded-full border border-cream-100/10 bg-night-900/50 px-3.5 py-1.5 text-cream-100/80 backdrop-blur-md">
          {d.annee}
        </span>

        {/* Voile et informations : visibles au survol, au focus du clavier, et en
            permanence sur les écrans sans pointeur fin (pas de survol au doigt). */}
        <>
          <span
            aria-hidden
            className="absolute inset-0 bg-night-900/55 opacity-0 transition-opacity duration-(--d-base) group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none"
          />
          <span
            aria-hidden
            className="absolute left-28 right-6 top-8 h-px origin-left scale-x-0 bg-gold-400 transition-transform duration-(--d-base) ease-expo group-hover:scale-x-100 group-focus-within:scale-x-100 pointer-coarse:scale-x-100 motion-reduce:transition-none"
          />
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-night-900/90 to-transparent"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 pb-12">
            <p className="label-caps flex items-center gap-2 text-cream-100">
              <span aria-hidden className="size-1.5 rounded-full bg-gold-400" />
              {d.delivreePar ?? 'Distinction'}
            </p>
            <h3 className="mt-2 font-display uppercase text-balance text-heading-sm text-cream-100">
              {txt(d, 'titre', langue)}
            </h3>
            <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-(--d-base) ease-expo group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100 pointer-coarse:grid-rows-[1fr] pointer-coarse:opacity-100 motion-reduce:transition-none">
              <div className="overflow-hidden">
                <p className="mt-2 text-caption leading-relaxed text-cream-100/85">
                  {txt(d, 'description', langue)}
                </p>
                {d.url && (
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="pointer-events-auto mt-3 inline-flex min-h-11 items-center gap-1.5 text-caption font-semibold text-cream-100 underline-offset-4 hover:text-gold-400 hover:underline"
                  >
                    {l({ fr: 'Voir la source →', en: 'See the source →' })}
                  </a>
                )}
              </div>
            </div>
          </div>
          <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-cream-100/80 px-3 py-1 text-caption font-semibold tracking-wide text-ink-700 opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none">
            {l({ fr: 'Cliquer pour agrandir', en: 'Click to enlarge' })}
          </span>
        </>
      </div>

      {open && <Agrandissement d={d} onFermer={() => setOpen(false)} />}
    </article>
  )
}

/**
 * Agrandissement plein écran d'une distinction.
 *
 * Même traitement que les autres surfaces modales du site (`BijouLightbox`,
 * `PanneauDemande`, `PanneauRecherche`) : dialogue annoncé, focus amené à
 * l'ouverture et rendu à la fermeture, Échap, arrière-plan verrouillé. La version
 * précédente était un simple bouton plein écran — aucun de ces points n'était traité.
 */
function Agrandissement({ d, onFermer }: { d: Distinction; onFermer: () => void }) {
  const { l, langue } = useLangue()
  const surface = usePiegeFocus<HTMLDivElement>(true)
  useLockBodyScroll(true)
  const reduit = useReducedMotion()

  useEffect(() => {
    const surTouche = (evenement: KeyboardEvent) => {
      if (evenement.key === 'Escape') onFermer()
    }
    document.addEventListener('keydown', surTouche)
    return () => document.removeEventListener('keydown', surTouche)
  }, [onFermer])

  return (
    <motion.div
      className="fixed inset-0 z-80 flex items-center justify-center bg-night-900/85 p-4 backdrop-blur-sm lg:p-10"
      initial={reduit ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DUR.fast, ease: EASE_EXPO }}
    >
      <button
        type="button"
        aria-label={l({ fr: 'Fermer l’agrandissement', en: 'Close the enlarged view' })}
        onClick={onFermer}
        className="absolute inset-0 cursor-zoom-out"
      />

      <div
        ref={surface}
        role="dialog"
        aria-modal="true"
        aria-label={txt(d, 'titre', langue)}
        className="relative flex items-center justify-center"
      >
        <ImageSite
          src={d.image}
          alt={txt(d, 'titre', langue)}
          className="max-h-[90vh] max-w-[92vw] rounded-md object-contain"
        />
      </div>
    </motion.div>
  )
}

/**
 * Entête de la section. Fourni par la page appelante : « Des moments qui comptent »
 * convient à la presse, pas à la page À propos, qui parle des distinctions.
 */
function Entete({ titre, lead }: { titre?: string; lead?: string }) {
  if (!titre) return null
  return (
    <div>
      <Eyebrow>Mes distinctions</Eyebrow>
      <h2 className="mt-4 max-w-3xl font-display uppercase text-display-lg">
        {titre}
        <span aria-hidden className="text-clay-500">
          .
        </span>
      </h2>
      {lead && <p className="mt-3 max-w-2xl text-body-lg text-ink-500">{lead}</p>}
    </div>
  )
}

interface Props {
  /** Distinctions à afficher. Absent = celles de l'admin. */
  distinctions?: Distinction[]
  /** Titre de la section, fourni par la page appelante. */
  titre?: string
  /** Ligne d'appoint sous le titre. */
  lead?: string
  /** Espacement ou fond ajoutés par la page appelante. */
  className?: string
}

export function DistinctionsCarousel({ distinctions, titre, lead, className }: Props) {
  const { l } = useLangue()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const items = distinctions ?? DISTINCTIONS
  const [index, setIndex] = useState(0)

  const scrollTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const target = Math.max(0, Math.min(items.length - 1, i))
    const child = el.children[target] as HTMLElement | undefined
    if (child)
      child.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      })
    setIndex(target)
  }

  const onScroll = () => {
    const el = ref.current
    if (!el) return
    const center = el.scrollLeft + el.clientWidth / 2
    let best = 0
    let bestDist = Number.POSITIVE_INFINITY
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement
      const cc = c.offsetLeft + c.clientWidth / 2
      const d = Math.abs(cc - center)
      if (d < bestDist) {
        bestDist = d
        best = i
      }
    })
    setIndex(best)
  }

  if (!items.length) {
    return (
      <section aria-label="Mes distinctions" className={cn('section-y bg-sand-50', className)}>
        <div className="marge-large">
          <p className="text-ink-500">
            {l({ fr: 'Aucune distinction ajoutée.', en: 'No distinction added.' })}
          </p>
        </div>
      </section>
    )
  }

  if (reduced) {
    return (
      <section aria-label="Mes distinctions" className={cn('section-y bg-sand-50', className)}>
        <div className="marge-large">
          <Entete titre={titre} lead={lead} />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((d, i) => (
              <Card key={d.id} d={d} rang={i} />
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-label="Mes distinctions"
      className={cn('section-y overflow-hidden bg-sand-50', className)}
    >
      <div className="marge-large">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Entete titre={titre} lead={lead} />
            <div className="hidden items-center gap-2 lg:flex">
              <button
                type="button"
                aria-label={l({ fr: 'Précédent', en: 'Previous' })}
                onClick={() => scrollTo(index - 1)}
                className="flex size-11 items-center justify-center rounded-full border border-sand-200 bg-sand-50 text-ink-700 hover:bg-ink-900 hover:text-cream-100"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label={l({ fr: 'Suivant', en: 'Next' })}
                onClick={() => scrollTo(index + 1)}
                className="flex size-11 items-center justify-center rounded-full border border-sand-200 bg-sand-50 text-ink-700 hover:bg-ink-900 hover:text-cream-100"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.12} y={24}>
        <div className="relative mt-10">
          <motion.div
            ref={ref}
            aria-roledescription="carousel"
            onScroll={onScroll}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: DUR.reveal, ease: EASE_EXPO, delay: 0.08 }}
            className={cn(
              // La section est montée hors du Container de la page : la piste est déjà
              // pleine largeur, une gouttière suffit. Des marges négatives la
              // pousseraient au-delà de la fenêtre.
              'marge-large scroll-pl-4 sm:scroll-pl-6 lg:scroll-pl-9',
              'flex snap-x snap-mandatory gap-[2px] overflow-x-auto pb-4',
              'scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            )}
          >
            {items.map((d, i) => (
              <motion.div
                key={d.id}
                className="w-[calc(85vw-1px)] shrink-0 snap-start sm:w-[calc(33.333vw-2px)] lg:w-[calc(25vw-1px)]"
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: DUR.reveal, ease: EASE_EXPO, delay: 0.14 + i * 0.06 }}
              >
                <Card d={d} rang={i} />
              </motion.div>
            ))}
          </motion.div>

          <Reveal delay={0.22} y={12} className="mt-6 flex items-center justify-center gap-3">
            <span className="tnum font-display text-caption tracking-wide text-ink-500">
              {String(index + 1).padStart(2, '0')}{' '}
              <span className="text-ink-500">/ {String(items.length).padStart(2, '0')}</span>
            </span>
            <span aria-hidden className="flex gap-1.5">
              {items.map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === index ? 'w-6 bg-clay-600' : 'w-1.5 bg-sand-200',
                  )}
                />
              ))}
            </span>
          </Reveal>
        </div>
      </Reveal>
    </section>
  )
}
