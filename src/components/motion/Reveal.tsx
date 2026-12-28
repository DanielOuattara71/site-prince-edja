import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { DUR, EASE_EXPO } from '@/lib/motion'
import { cn } from '@/lib/cn'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface RevealProps {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}

export function Reveal({ children, delay = 0, y = 32, className }: RevealProps) {
  const reducedMotion = useReducedMotion()

  // Toujours le même élément : la préférence n'est connue qu'après le montage, et changer de balise
  // recréait le contenu (une saisie déjà commencée était effacée).
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      animate={reducedMotion ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.25 }}
      transition={
        reducedMotion ? { duration: 0 } : { duration: DUR.reveal, ease: EASE_EXPO, delay }
      }
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}
