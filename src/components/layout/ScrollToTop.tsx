import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Défilement vers une ancre de la page affichée.
 *
 * React Router pousse l'URL sans déclencher le défilement natif du navigateur : sans cela, un
 * lien `#audience` ne ferait rien. `scroll-padding-top` aligne la section sous la barre flottante.
 * Le placement à l'ouverture d'une autre page se fait quand elle est montée (`useArriveePage`).
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!hash) return
    document
      .getElementById(hash.slice(1))
      ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }, [pathname, hash, reducedMotion])

  return null
}
