import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { TEXTES } from '@/acces/textes'
import { espacesFrancaises } from '@/lib/typographie'
import { DICTIONNAIRE } from './dictionnaire'
import { LangueContexte } from './contexteLangue'
import type { ContexteLangue } from './contexteLangue'
import type { Langue } from './dictionnaire'

const CLE = 'pe:langue'

function langueInitiale(): Langue {
  if (typeof window === 'undefined') return 'fr'
  try {
    const stockee = window.localStorage.getItem(CLE)
    if (stockee === 'fr' || stockee === 'en') return stockee
  } catch {
    /* stockage indisponible : on reste sur le français */
  }
  return 'fr'
}

export function FournisseurLangue({ children }: { children: ReactNode }) {
  // Serveur et premier rendu client identiques ('fr', seule langue publiée aujourd'hui).
  // La préférence stockée est relue après le montage ; sinon tout le texte exact
  // divergerait dès que l'utilisateur a choisi 'en'.
  const [langue, setLangue] = useState<Langue>('fr')

  useEffect(() => {
    const stockee = langueInitiale()
    if (stockee !== 'fr') setLangue(stockee)
  }, [])

  // L'attribut lang du document doit dire la vérité : c'est lui qui choisit la voix
  // de synthèse et les règles de césure. Un sélecteur qui ne toucherait que le texte
  // laisserait un `<html lang="fr">` mentant sur du contenu anglais.
  useEffect(() => {
    document.documentElement.lang = langue
    document.documentElement.dir = 'ltr'
  }, [langue])

  const definirLangue = useCallback((suivante: Langue) => {
    setLangue(suivante)
    try {
      window.localStorage.setItem(CLE, suivante)
    } catch {
      /* le choix ne survivra pas à la session ; la bascule reste immédiate */
    }
  }, [])

  const valeur = useMemo<ContexteLangue>(
    () => ({
      langue,
      definirLangue,
      t: (cle) => espacesFrancaises(TEXTES[cle]?.[langue] ?? DICTIONNAIRE[langue][cle]),
      l: (libelle) => espacesFrancaises(libelle[langue]),
      afficherLangue: (nom) => `${DICTIONNAIRE[langue]['langue.changerPrefixe']} ${nom}`,
    }),
    [langue, definirLangue],
  )

  return <LangueContexte.Provider value={valeur}>{children}</LangueContexte.Provider>
}
