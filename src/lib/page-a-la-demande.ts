import { createElement, lazy, useState, type ComponentType } from 'react'

type Page<P> = ComponentType<P> & { precharger: () => Promise<void> }

/**
 * `lazy`, qui s'affiche d'emblée quand son code est déjà arrivé. `lazy` seul passe toujours par
 * l'écran d'attente, et React l'y laisse 300 ms : le rideau restait fermé pour rien.
 */
export function pageALaDemande<P extends object>(
  charger: () => Promise<{ default: ComponentType<P> }>,
): Page<P> {
  const Attendue = lazy(charger) as unknown as ComponentType<P>
  let prete: ComponentType<P> | null = null
  function PageALaDemande(props: P) {
    // Fixé au montage : changer de composant en cours de route effacerait la saisie du visiteur.
    const [Contenu] = useState(() => prete ?? Attendue)
    return createElement(Contenu, props)
  }
  return Object.assign(PageALaDemande, {
    precharger: () =>
      charger().then(
        (module) => void (prete = module.default),
        () => {}, // l'affichage de la page redemandera le code et montrera l'erreur
      ),
  })
}
