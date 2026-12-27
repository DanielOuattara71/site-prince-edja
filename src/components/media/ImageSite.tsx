import { useEffect, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { cadrageDe, srcSetDe } from '@/lib/images'

/**
 * `<img>` des contenus : tailles adaptées, point de cadrage de l'admin et espace réservé propre
 * (avec le texte alternatif) quand le fichier ne répond pas.
 */
export function ImageSite({ src = '', srcSet, alt = '', className, ...reste }: ComponentProps<'img'>) {
  const ref = useRef<HTMLImageElement>(null)
  const [absente, setAbsente] = useState('')
  // L'échec peut précéder l'arrivée du JavaScript : `onError` n'a alors personne à prévenir.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth === 0) setAbsente(src)
  }, [src])

  if (absente && absente === src)
    return (
      <span
        {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
        className={cn(className, 'flex items-center justify-center bg-sand-200 p-4 text-center')}
      >
        <span className="line-clamp-3 text-caption text-ink-700">{alt}</span>
      </span>
    )
  return (
    <img
      ref={ref}
      src={src}
      srcSet={srcSet ?? srcSetDe(src)}
      alt={alt}
      onError={() => setAbsente(src)}
      className={className}
      style={cadrageDe(src)}
      {...reste}
    />
  )
}
