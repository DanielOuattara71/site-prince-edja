import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { cadrageDe, srcSetDe } from '@/lib/images'

interface LazyImageProps {
  src: string
  alt: string
  ratio?: string
  priority?: boolean
  /** Sources alternatives, pour ne pas servir une image plus large que l'écran. */
  srcSet?: string
  sizes?: string
  className?: string
  imgClassName?: string
}

export function LazyImage({
  src,
  alt,
  ratio,
  priority = false,
  srcSet,
  sizes,
  className,
  imgClassName,
}: LazyImageProps) {
  const [loaded, setLoaded] = useState(priority)
  const [absente, setAbsente] = useState(false)
  const [vue, setVue] = useState(src)
  if (vue !== src) {
    setVue(src)
    setAbsente(false)
  }
  const imgRef = useRef<HTMLImageElement>(null)

  // L'image peut être déjà en cache à l'hydratation (SSR pré-rendu) : l'événement `onLoad`
  // n'aurait jamais de récepteur. `complete` couvre ce cas.
  useEffect(() => {
    if (!imgRef.current?.complete) return
    if (imgRef.current.naturalWidth > 0) setLoaded(true)
    else setAbsente(true)
  }, [src])

  return (
    <figure
      className={cn('relative overflow-hidden bg-sand-200', className)}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      <img
        ref={imgRef}
        src={src}
        srcSet={srcSet ?? srcSetDe(src)}
        sizes={sizes ?? (priority ? '100vw' : 'auto, 100vw')}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => setAbsente(true)}
        style={cadrageDe(src)}
        className={cn(
          'h-full w-full object-cover transition-[opacity,filter,transform] duration-(--d-reveal) ease-expo',
          loaded ? 'opacity-100 blur-none' : 'opacity-0 blur-md',
          !loaded && 'scale-105',
          imgClassName,
        )}
      />
      {absente && alt ? (
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center p-4 text-center text-caption text-ink-700"
        >
          {alt}
        </span>
      ) : null}
    </figure>
  )
}
