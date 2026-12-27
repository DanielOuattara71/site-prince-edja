import type { Variants } from 'motion/react'

export const EASE_EXPO = [0.16, 1, 0.3, 1] as const
export const EASE_QUART = [0.76, 0, 0.24, 1] as const

export const DUR = {
  fast: 0.25,
  base: 0.45,
  reveal: 0.75,
} as const

/**
 * Rideau entre les pages, en ms : environ 1,1 s sur ordinateur et 0,9 s sur téléphone (choix du
 * client, 27/12/2026). `passage` : montée, puis sortie. `pas` : écart entre deux lettres.
 * `attenteMax` : le rideau s'ouvre toujours, même si une image tarde. Où il apparaît :
 * `trajets-rideau.ts`.
 */
export const RIDEAU = {
  passage: 380,
  lettre: 240,
  pas: 14,
  pause: 40,
  attenteMax: 2500,
  mobile: 0.8,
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
