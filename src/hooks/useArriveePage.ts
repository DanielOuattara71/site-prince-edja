import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/** Où l'on était en quittant chaque adresse de l'historique, le temps de la visite. */
const positions = new Map<string, number>()

/** À poser une fois, au-dessus des pages : retient la position au moment où l'adresse change. */
export function useMemoirePosition() {
  const { key, pathname } = useLocation()
  const type = useNavigationType()
  const [premiereCle] = useState(key)
  const page = useRef(pathname)
  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])
  // La page quittée est encore à l'écran quand ce nettoyage s'exécute : la position est la sienne.
  useLayoutEffect(() => () => void positions.set(key, window.scrollY), [key])
  // Retour dans la même page (pagination, filtre, ancre) : rien n'est remonté, on replace ici.
  useLayoutEffect(() => {
    const position = page.current === pathname && type === 'POP' ? positions.get(key) : undefined
    page.current = pathname
    if (position !== undefined) window.scrollTo({ top: position, behavior: 'instant' })
  }, [key, pathname, type])
  return premiereCle
}

/**
 * À poser dans la page : s'exécute quand elle vient d'être montée, donc quand ses ancres existent.
 * Retour arrière : position quittée. Ancre : sa section. Sinon : haut de page.
 */
export function useArriveePage(premiereCle: string) {
  const { key, hash } = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => {
    const position = type === 'POP' ? positions.get(key) : undefined
    // Page servie avec le site : le visiteur a pu commencer à la faire défiler.
    if (position === undefined && key === premiereCle) return
    const ancre = position === undefined && hash ? document.getElementById(hash.slice(1)) : null
    if (ancre) ancre.scrollIntoView({ behavior: 'instant', block: 'start' })
    else window.scrollTo({ top: position ?? 0, behavior: 'instant' })
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- à l'arrivée seulement
  }, [])
}
