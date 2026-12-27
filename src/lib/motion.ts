import type { Variants } from 'motion/react'

export const EASE_EXPO = [0.16, 1, 0.3, 1] as const
export const EASE_QUART = [0.76, 0, 0.24, 1] as const

export const DUR = {
  fast: 0.25,
  base: 0.45,
  reveal: 0.75,
} as const

/**
 * Rideau entre les pages, réglage « ocre et vif » choisi par le client (27/12/2026), en ms.
 * `passage` : montée, puis sortie. `retardPage` : écart entre l'écran de chargement et le pan
 * ocre qui le suit. `mobile` : tout est plus court sur téléphone. `attenteMax` : le rideau
 * s'ouvre toujours, même si une image tarde.
 */
export const RIDEAU = {
  passage: 450,
  lettre: 300,
  pas: 24,
  pause: 80,
  retardPage: 110,
  attenteMax: 2500,
  mobile: 0.75,
  courbe: 'cubic-bezier(0.87, 0, 0.13, 1)',
  courbeLettres: `cubic-bezier(${EASE_EXPO.join()})`,
} as const

export const rythmeRideau = () => (window.innerWidth < 768 ? RIDEAU.mobile : 1)

export const STAGGER_STEP = 0.08

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DUR.reveal, ease: EASE_EXPO },
  },
}

export const itemUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DUR.reveal, ease: EASE_EXPO },
  },
}

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: STAGGER_STEP },
  },
}

const INTRO_KEY = 'pe:intro-jouee'

export function introAlreadyPlayed(): boolean {
  try {
    return Boolean(sessionStorage.getItem(INTRO_KEY))
  } catch {
    return false
  }
}

export function introDelay(): number {
  if (typeof window === 'undefined') return 0
  // Le héros démarre quand le loader se retire (LoaderIntro : 3 × 400 + 550 + 80 ms).
  return introAlreadyPlayed() ? 0 : 1.75
}

export function markIntroDone(): void {
  try {
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {
    /* stockage indisponible : l'intro se rejouera simplement */
  }
}
