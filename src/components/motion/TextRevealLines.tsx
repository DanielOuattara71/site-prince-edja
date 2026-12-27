import {motion} from 'motion/react'
import { EASE_EXPO } from '@/lib/motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface TextRevealLinesProps {
  lines: string[]
  as?: 'h1' | 'h2' | 'p'
  delay?: number
  className?: string
}

export function TextRevealLines({ lines, as = 'p', delay = 0, className }: TextRevealLinesProps) {
  const reducedMotion = useReducedMotion()
  const Tag = as

  if (reducedMotion) {
    return (
      <Tag aria-label={lines.join(' ')} className={className}>
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </Tag>
    )
  }

  return (
    <Tag aria-label={lines.join(' ')} className={className}>
      {lines.map((line, index) => (
        <span key={line} aria-hidden className="-my-[0.16em] block overflow-hidden py-[0.16em]">
          <motion.span
            initial={{ y: '130%' }}
            animate={{ y: '0%' }}
            transition={{
              duration: 0.85,
              ease: EASE_EXPO,
              delay: delay + index * 0.09,
            }}
            className="block will-change-transform"
          >
            {line || '\u00A0'}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
