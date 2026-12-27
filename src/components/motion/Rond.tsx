import { useEffect, useRef } from 'react'

/**
 * Rond avec un texte qui suit la souris sur les images marquées `data-rond="Voir la pièce"`.
 * Une seule instance, à la racine. Le pointeur du système reste visible, et le curseur Gye Nyame
 * garde ses zones `data-curseur` : une image ne porte jamais les deux.
 */
export function Rond() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const rond = ref.current
    if (
      !rond ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return

    const cacher = () => rond.classList.remove('rond--visible')
    const suivre = (event: PointerEvent) => {
      const image =
        event.target instanceof Element ? event.target.closest<HTMLElement>('[data-rond]') : null
      if (!image) return cacher()
      rond.textContent = image.dataset.rond ?? ''
      rond.style.translate = `calc(${event.clientX}px - 50%) calc(${event.clientY}px - 50%)`
      rond.classList.add('rond--visible')
    }
    window.addEventListener('pointermove', suivre, { passive: true })
    window.addEventListener('pointerdown', cacher)
    window.addEventListener('scroll', cacher, { passive: true })
    document.documentElement.addEventListener('pointerleave', cacher)
    return () => {
      window.removeEventListener('pointermove', suivre)
      window.removeEventListener('pointerdown', cacher)
      window.removeEventListener('scroll', cacher)
      document.documentElement.removeEventListener('pointerleave', cacher)
    }
  }, [])

  return <div ref={ref} className="rond" aria-hidden="true" />
}
