import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { UNSAFE_NavigationContext, type Navigator } from 'react-router'
import { SITE } from '@/acces/site'
import { ContexteRideau } from '@/components/motion/rideau-contexte'
import { cn } from '@/lib/cn'
import { RIDEAU, rythmeRideau } from '@/lib/motion'
import { trajetAutorise } from '@/lib/trajets-rideau'

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Les deux premières images visibles de la page, prêtes à être affichées. */
function imagesPretes() {
  const visibles = [...document.querySelectorAll<HTMLImageElement>('#contenu img')].filter((image) => {
    if (image.loading !== 'lazy') return true
    const { top, height } = image.getBoundingClientRect()
    return height > 0 && top < window.innerHeight
  })
  return Promise.all(visibles.slice(0, 2).map((image) => image.decode().catch(() => {})))
}

/** La page recule autour du centre de l'écran, pas de son propre centre, situé bien plus bas. */
function reculer(duration: number) {
  return [...document.querySelectorAll('#contenu, #contenu ~ footer')].map((element) => {
    const transformOrigin = `50% ${window.innerHeight / 2 - element.getBoundingClientRect().top}px`
    return element.animate(
      [
        { transform: 'none', transformOrigin },
        { transform: 'translateY(-4vh) scale(0.93)', transformOrigin },
      ],
      { duration, easing: RIDEAU.courbe, fill: 'forwards' },
    )
  })
}

interface RideauProps {
  children: ReactNode
  /** Demande le code de la page visée, pour qu'elle soit prête quand l'écran est couvert. */
  precharger?: (chemin: string) => Promise<void> | undefined
}

/**
 * Rideau entre deux pages, au clic, pour les seuls trajets de `trajets-rideau.ts`.
 *
 * Il intercepte `push`, par où passent tous les liens et la recherche : aucun lien n'est à modifier,
 * et le nouvel onglet, le clavier, `replace` et le bouton retour gardent leur comportement normal.
 */
export function Rideau({ children, precharger }: RideauProps) {
  const contexte = useContext(UNSAFE_NavigationContext)
  const panneau = useRef<HTMLDivElement>(null)
  const ligne = useRef<HTMLDivElement>(null)
  const recul = useRef<Animation[]>([])
  const phase = useRef<'repos' | 'monte' | 'ouvre'>('repos')
  const partir = useRef(() => {})
  const code = useRef<Promise<void> | undefined>(undefined)
  const pageMontee = useRef(() => {})
  /** Change à chaque passage et à chaque annulation : une séquence dépassée s'arrête d'elle-même. */
  const passage = useRef(0)
  const [couvert, setCouvert] = useState(false)

  const ranger = useCallback(() => {
    passage.current++
    phase.current = 'repos'
    recul.current.forEach((animation) => animation.cancel())
    recul.current = []
    document.body.classList.remove('rideau-la')
    if (panneau.current) {
      panneau.current.style.visibility = 'hidden'
      panneau.current.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
    }
    setCouvert(false)
  }, [])

  const jouer = useCallback(async () => {
    const rideau = panneau.current!
    const numero = ++passage.current
    const rythme = rythmeRideau()
    const duration = RIDEAU.passage * rythme
    phase.current = 'monte'
    rideau.style.visibility = 'visible'
    document.body.classList.add('rideau-la')
    recul.current = reculer(duration)
    const montee = rideau.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], {
      duration,
      easing: RIDEAU.courbe,
      fill: 'forwards',
    })
    const lettres = [...rideau.querySelectorAll('[data-lettre]')].map((lettre, i) =>
      lettre.animate([{ transform: 'translateY(118%)' }, { transform: 'none' }], {
        duration: RIDEAU.lettre * rythme,
        delay: duration * 0.6 + i * RIDEAU.pas * rythme,
        easing: RIDEAU.courbeLettres,
        fill: 'both',
      }),
    )
    try {
      await Promise.all([montee, ...lettres].map((animation) => animation.finished))
      if (numero !== passage.current) return

      // L'écran est couvert : la page change derrière, sans fondu. La souris n'a pas bougé, le
      // curseur Gye Nyame se croirait encore sur sa galerie : on lui dit qu'il en est sorti.
      document.dispatchEvent(new MouseEvent('mouseout'))
      recul.current.forEach((animation) => animation.cancel())
      const limite = pause(RIDEAU.attenteMax)
      const arrivee = new Promise<void>((r) => (pageMontee.current = r))
      await Promise.race([code.current, limite])
      if (numero !== passage.current) return
      phase.current = 'ouvre'
      setCouvert(true)
      partir.current()
      await Promise.race([Promise.all([pause(RIDEAU.pause), arrivee.then(imagesPretes)]), limite])
      if (numero !== passage.current) return

      await rideau.animate([{ transform: 'none' }, { transform: 'translateY(calc(-100% - 2px))' }], {
        duration,
        easing: RIDEAU.courbe,
        fill: 'forwards',
      }).finished
      if (numero === passage.current) ranger()
    } catch {
      // Animation annulée par `ranger` : le retour arrière a pris la main.
    }
  }, [ranger])

  const direct = contexte.navigator
  const push = useCallback<Navigator['push']>(
    (vers, ...reste) => {
      const chemin = typeof vers === 'string' ? vers : (vers.pathname ?? '')
      const ici = window.location.pathname
      partir.current = () => direct.push(vers, ...reste)
      code.current = chemin === ici ? undefined : precharger?.(chemin)
      const trajet = trajetAutorise(ici, chemin, reste[0])
      const autorise =
        phase.current !== 'ouvre' &&
        trajet &&
        panneau.current?.animate &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!autorise) {
        if (phase.current === 'monte') ranger()
        partir.current()
        return
      }
      ligne.current!.style.visibility = trajet.ligne ? '' : 'hidden'
      if (phase.current === 'repos') void jouer()
      // Sinon il monte déjà : ce second clic n'a changé que la destination.
    },
    [direct, jouer, precharger, ranger],
  )

  useEffect(() => {
    window.addEventListener('popstate', ranger)
    return () => {
      window.removeEventListener('popstate', ranger)
      ranger()
    }
  }, [ranger])

  // Tout le reste (`replace`, `go`, adresses) vient du routeur, par héritage.
  const navigation = useMemo(
    () => ({ ...contexte, navigator: { __proto__: direct, push } as unknown as Navigator }),
    [contexte, direct, push],
  )
  const annoncerPage = useCallback(() => pageMontee.current(), [])
  const etat = useMemo(() => ({ couvert, annoncerPage }), [couvert, annoncerPage])

  return (
    <UNSAFE_NavigationContext.Provider value={navigation}>
      <ContexteRideau.Provider value={etat}>{children}</ContexteRideau.Provider>
      <div
        ref={panneau}
        data-rideau
        aria-hidden
        style={{ visibility: 'hidden' }}
        className="fixed inset-0 z-[70] grid place-items-center bg-night-900 text-cream-100"
      >
        <span className="rideau-marque whitespace-nowrap font-display uppercase">
          {[...SITE.name, '.'].map((lettre, i, { length }) =>
            lettre === ' ' ? (
              ' '
            ) : (
              <span
                key={i}
                className={cn('lettre-masquee', i === length - 1 && 'text-clay-500')}
              >
                <span data-lettre className="inline-block">
                  {lettre}
                </span>
              </span>
            ),
          )}
        </span>
        {/* Sous le panneau, donc hors de l'écran tant qu'il ne s'ouvre pas. */}
        <div ref={ligne} data-ligne className="absolute inset-x-0 top-full h-0.5 bg-clay-500" />
      </div>
    </UNSAFE_NavigationContext.Provider>
  )
}
