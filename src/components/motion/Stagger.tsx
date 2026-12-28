import { Children, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { itemUp, STAGGER_STEP } from '@/lib/motion'
import { cn } from '@/lib/cn'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface StaggerProps {
  children: ReactNode
  className?: string
  staggerStep?: number
  delayChildren?: number
}

/** L'état final, posé d'emblée. */
const POSE = { ...itemUp, visible: { opacity: 1, y: 0, transition: { duration: 0 } } }

export function Stagger({
  children,
  className,
  staggerStep = STAGGER_STEP,
  delayChildren = 0,
}: StaggerProps) {
  const reducedMotion = useReducedMotion()

  // Toujours les mêmes éléments, comme `Reveal` : le contenu n'est jamais recréé.
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      animate={reducedMotion ? 'visible' : undefined}
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: {},
        visible: reducedMotion
          ? {}
          : { transition: { staggerChildren: staggerStep, delayChildren } },
      }}
      className={cn(className)}
    >
      {Children.map(children, (child) =>
        child ? <motion.div variants={reducedMotion ? POSE : itemUp}>{child}</motion.div> : null,
      )}
    </motion.div>
  )
}
