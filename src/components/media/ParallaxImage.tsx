import { useRef } from 'react'
import type { ReactNode } from 'react'
import {motion, useScroll, useTransform} from 'motion/react'
import { cn } from '@/lib/cn'
import { cadrageDe, srcSetDe } from '@/lib/images'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface ParallaxImageProps {
  src: string
  alt: string
  priority?: boolean
  range?: number
  ratio?: string
  zoomOnHover?: boolean
  /** Sources alternatives, pour ne pas servir une image plus large que l'écran. */
  srcSet?: string
  sizes?: string
  className?: string
  imgClassName?: string
  /** Calque posé sur l'image (vidéo du héros). */
  children?: ReactNode
}

export function ParallaxImage({
  src,
  alt,
  priority = false,
  range = 6,
  ratio,
  zoomOnHover = false,
  srcSet,
  sizes,
  className,
  imgClassName,
  children,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`-${range}%`, `${range}%`])

  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden', className)}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      <div
        className={cn(
          'h-full w-full transition-transform duration-(--d-reveal) ease-expo',
          zoomOnHover && 'group-hover:scale-[1.03]',
        )}
      >
        <motion.img
          src={src}
          srcSet={srcSet ?? srcSetDe(src)}
          sizes={sizes ?? (priority ? '100vw' : 'auto, 100vw')}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          style={{ ...cadrageDe(src), ...(reducedMotion ? {} : { y }) }}
          className={cn('h-full w-full scale-[1.15] object-cover', imgClassName)}
        />
        {children}
      </div>
    </div>
  )
}
