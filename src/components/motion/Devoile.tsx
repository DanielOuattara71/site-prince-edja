import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { EASE_EXPO } from '@/lib/motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface DevoileProps {
  children: ReactNode
  /** Place dans la rangée : chaque image part 90 ms après la précédente. */
  rang?: number
  /** Attente supplémentaire, en secondes, pour une image déjà à l'écran à l'arrivée. */
  retard?: number
  className?: string
  /** Texte du rond qui suit la souris (`Rond`). */
  rond?: string
}

/** Image de la boutique, dévoilée de gauche à droite quand elle entre à l'écran. */
export function Devoile({ children, rang = 0, retard = 0, className, rond }: DevoileProps) {
  const reduit = useReducedMotion()
  const cadre = cn('relative overflow-hidden bg-sand-200', className)

  if (reduit)
    return (
      <div data-rond={rond} className={cadre}>
        {children}
      </div>
    )
  // C'est le cadre qu'on observe : l'image, elle, est entièrement masquée au départ.
  return (
    <motion.div
      data-rond={rond}
      className={cadre}
      initial="masque"
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    >
      <motion.div
        className="h-full w-full"
        variants={{
          masque: { clipPath: 'inset(0% 100% 0% 0%)' },
          visible: {
            clipPath: 'inset(0% 0% 0% 0%)',
            transition: { duration: 1, ease: EASE_EXPO, delay: retard + rang * 0.09 },
          },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}
