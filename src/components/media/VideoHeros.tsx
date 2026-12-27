import { useEffect, useRef, useState } from 'react'
import { cadrageDe, videoDe } from '@/lib/images'

/**
 * Vidéo du héros, posée sur son image d'attente. Elle ne se charge qu'une fois la page affichée, et
 * jamais si le visiteur économise ses données ou réduit les animations : l'image suffit alors.
 */
export function VideoHeros({ image }: { image: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [source, setSource] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const reseau = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } })
      .connection
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (calme || reseau?.saveData || /2g/.test(reseau?.effectiveType ?? '')) return
    const charger = () => setSource(videoDe(image, window.innerWidth))
    if (document.readyState === 'complete') charger()
    else window.addEventListener('load', charger, { once: true })
    return () => {
      window.removeEventListener('load', charger)
      setSource(null)
      setVisible(false)
    }
  }, [image])

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const observateur = new IntersectionObserver(([entree]) => {
      if (entree?.isIntersecting) video.play().catch(() => {})
      else video.pause()
    })
    observateur.observe(video)
    return () => observateur.disconnect()
  }, [source])

  if (!source) return null
  return (
    <video
      ref={ref}
      src={source}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      tabIndex={-1}
      onPlaying={() => setVisible(true)}
      onError={() => setSource(null)}
      style={cadrageDe(image)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-(--d-reveal) ${visible ? 'opacity-100' : 'opacity-0'}`}
    />
  )
}
