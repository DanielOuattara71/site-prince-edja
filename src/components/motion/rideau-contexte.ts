import { createContext, useContext } from 'react'

interface EtatRideau {
  /** Vrai quand le rideau cache l'écran : la page change sans fondu, derrière lui. */
  couvert: boolean
  /** Appelé par la page qui vient d'être montée ; le rideau peut s'ouvrir. */
  annoncerPage: () => void
}

export const ContexteRideau = createContext<EtatRideau>({ couvert: false, annoncerPage: () => {} })
export const useRideau = () => useContext(ContexteRideau)
