import { useRef, type ReactNode } from 'react'
import { motion, useScroll, useTransform, type MotionStyle } from 'motion/react'
import { ImageSite } from '@/components/media/ImageSite'

interface EcranCinemaProps {
  src: string
  srcSet?: string
  alt: string
  /** Photo en hauteur : posée à droite sur ordinateur, au lieu de remplir l'écran. */
  portrait: boolean
  /** Titre du film, au pied de l'écran. */
  children: ReactNode
}

/**
 * Ouverture de Taste & Travel, seul moment fort de la page : l'écran de cinéma s'ouvre au
 * défilement jusqu'à remplir la fenêtre. Mouvement réduit : l'écran est ouvert d'emblée
 * (`.projection`, globals.css).
 */
export function EcranCinema({ src, srcSet, alt, portrait, children }: EcranCinemaProps) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const ouverture = useTransform(scrollYProgress, (p) => {
    const t = Math.min(1, p / 0.8)
    return t * t * (3 - 2 * t)
  })

  return (
    <section ref={ref} data-theme-bare="dark" className="projection bg-clay-700 text-cream-100">
      <div className="projection__salle">
        <motion.div
          className="projection__ecran absolute inset-0 bg-clay-600"
          style={{ '--ouverture': ouverture } as MotionStyle}
        >
          <ImageSite
            src={src}
            srcSet={srcSet}
            alt={alt}
            sizes={portrait ? '(min-width: 48rem) 62vw, 145vw' : '100vw'}
            fetchPriority="high"
            className={portrait ? 'projection__portrait' : undefined}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900/90 via-night-900/60 via-40% to-night-900/0 to-65% md:from-night-900/85 md:via-night-900/25 md:via-45% md:to-night-900/20 md:to-100%" />
        </motion.div>
        <div className="marge-large absolute inset-x-0 bottom-0 space-y-2 pb-10 lg:pb-12">
          {children}
        </div>
      </div>
    </section>
  )
}
