import { useRef, useState } from 'react'
import { ImageSite } from '@/components/media/ImageSite'
import {motion,
  useMotionValueEvent,
  useScroll,
  useTransform} from 'motion/react'
import { MoveRight } from 'lucide-react'
import { parNumero } from '@/acces/ordre'
import { EPISODES_XPLORE } from '@/acces/projets'
import { FondMotif } from '@/components/motifs/FondMotif'
import type { Episode } from '@/types'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/Button'
import { TitreAjuste } from '@/components/ui/TitreAjuste'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useLangue } from '@/i18n/contexteLangue'

function Panel({ episode, index }: { episode: Episode; index: number }) {
  const alignRight = index % 2 === 1
  const { l, langue } = useLangue()
  const titre = langue === 'en' && episode.titreEn ? episode.titreEn : episode.titre
  const pitch = langue === 'en' && episode.pitchEn ? episode.pitchEn : episode.pitch

  return (
    <article className="relative h-full w-screen shrink-0 overflow-hidden">
      {episode.image ? (
        <ImageSite
          src={episode.image}
          sizes="100vw"
          alt=""
          loading={index === 0 ? 'eager' : 'lazy'}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <FondMotif numero={episode.numero} cote={alignRight ? 'gauche' : 'droite'} />
      )}
      <div
        className={cn(
          // Sur téléphone, le texte est toujours à gauche et couvre la photo : voile de ce côté, plus dense.
          'absolute inset-0 bg-gradient-to-r from-night-900/90 via-night-900/65 to-night-900/25 lg:via-night-900/30 lg:to-transparent',
          alignRight && 'lg:bg-gradient-to-l',
        )}
      />
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-1/2 -translate-y-1/2 select-none font-display uppercase leading-none text-cream-100/10 text-display-xl',
          alignRight ? 'left-0' : 'right-0',
        )}
      >
        {episode.numero}
      </span>

      <div
        className={cn(
          'relative z-10 flex h-full max-w-2xl flex-col justify-center gap-5 px-5 sm:px-8 lg:max-w-4xl lg:px-16 xl:px-20',
          alignRight && 'lg:ml-auto lg:text-right',
        )}
      >
        <p className="label-caps text-gold-400">
          Film {episode.numero} · {episode.lieu}
        </p>
        <TitreAjuste
          niveau={3}
          texte={titre}
          lignes={3}
          className="text-cream-100 lg:[--corps:var(--text-display-xl)]"
        />
        <p className="text-body-lg text-cream-100/80">{pitch}</p>
        <div className={cn('pt-2', alignRight && 'lg:flex lg:justify-end')}>
          <Button to={`/xplore/${episode.slug}`} carte="episode" variant="ghost-light">
            {l({ fr: 'Voir l’épisode', en: 'View the episode' })}
          </Button>
        </div>
      </div>
    </article>
  )
}

/**
 * Album d'épisodes en panneaux plein écran. X'PLORE passe ses propres épisodes ; une page de
 * projet passe ceux du projet (contrat 1.15.0 § 32.5). Le composant reste identique des deux
 * côtés : c'est la même grammaire visuelle, pas une copie.
 */
export function AlbumScroll({ episodes }: { episodes?: Episode[] }) {
  const { l } = useLangue()
  // La saison se lit du film 01 au dernier, comme sur la carte.
  const liste = episodes ?? parNumero(EPISODES_XPLORE)
  const COUNT = liste.length
  const sectionRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })
  const x = useTransform(scrollYProgress, [0, 1], ['0vw', `-${(COUNT - 1) * 100}vw`])
  const hintOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0])
  const [index, setIndex] = useState(0)

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    // Le panneau qui occupe le plus d'écran, d'après la même course que `x`.
    setIndex(Math.round(value * (COUNT - 1)))
  })

  if (COUNT === 0) return null

  if (reducedMotion) {
    return (
      <section aria-label={l({ fr: 'Album des épisodes', en: 'Episode album' })} className="bg-night-900">
        {liste.map((episode, index) => (
          <div key={episode.slug} className="h-svh">
            <Panel episode={episode} index={index} />
          </div>
        ))}
      </section>
    )
  }

  return (
    <section
      ref={sectionRef}
      aria-label={l({
        fr: 'Album des épisodes, feuilletez en scrollant',
        en: 'Episode album, scroll to browse',
      })}
      data-curseur="galerie"
      className="relative bg-night-900"
      style={{ height: `${COUNT * 100}vh` }}
    >
      <div className="grain sticky top-0 h-svh overflow-hidden">
        <motion.div style={{ x }} className="flex h-full w-full">
          {liste.map((episode, index) => (
            <Panel key={episode.slug} episode={episode} index={index} />
          ))}
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 z-20 h-0.5 bg-cream-100/15">
          <motion.div
            style={{ scaleX: scrollYProgress }}
            className="h-full origin-left bg-gold-400"
          />
        </div>

        <p
          aria-hidden
          className="tnum absolute bottom-6 left-5 z-20 font-display uppercase text-heading-sm text-cream-100 lg:left-10"
        >
          {String(index + 1).padStart(2, '0')}
          <span className="text-cream-100/60"> / {String(COUNT).padStart(2, '0')}</span>
        </p>

        <motion.p
          style={{ opacity: hintOpacity }}
          className="label-caps absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 text-cream-100/70 md:flex"
        >
          {l({ fr: 'Scroll pour feuilleter', en: 'Scroll to browse' })}
          <MoveRight aria-hidden className="size-4 text-gold-400" />
        </motion.p>
      </div>
    </section>
  )
}
