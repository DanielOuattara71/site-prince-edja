import type { CSSProperties, ReactNode } from 'react'

import { cn } from '@/lib/cn'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface MarqueeProps {
  children: ReactNode
  duration?: number
  reverse?: boolean
  className?: string
}

export function Marquee({ children, duration = 36, reverse = false, className }: MarqueeProps) {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) {
    return (
      // Sans défilement, tout passe à la ligne : rien n'est caché, rien à faire glisser.
      <div className={className}>
        <div className="flex flex-wrap items-center gap-y-4 *:max-w-full **:whitespace-normal">
          {children}
        </div>
      </div>
    )
  }

  return (
    <div className={cn('group overflow-hidden', className)}>
      <div
        style={{ '--marquee-duration': `${duration}s` } as CSSProperties}
        className={cn(
          'marquee-track flex w-max items-center',
          reverse && '[animation-direction:reverse]',
        )}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div aria-hidden className="flex shrink-0 items-center">
          {children}
        </div>
      </div>
    </div>
  )
}
