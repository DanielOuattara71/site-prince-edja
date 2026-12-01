import type { Langue } from '@/i18n/dictionnaire'
import {
  chargerDonnees,
  invaliderDonnees,
  type FamilleRuntime,
} from '@/api/donnees-runtime'

export type EtatChargement = 'initial' | 'chargement' | 'pret' | 'erreur'

export const cleDonnees = (famille: FamilleRuntime, langue: Langue) => `${famille}:${langue}`

export interface InstantaneDonnees {
  donnees: Record<string, unknown>
  etat: Record<string, EtatChargement>
  erreur: Record<string, string | null>
}

export interface MagasinDonnees {
  abonner: (ecouteur: () => void) => () => void
  instantane: () => InstantaneDonnees
  charger: (famille: FamilleRuntime, langue: Langue, forcer?: boolean) => Promise<void>
}

/** Magasin isolé par instance de fournisseur : chaque abonné ne re-rend que pour sa clé. */
export function creerMagasin(): MagasinDonnees {
  let instantane: InstantaneDonnees = { donnees: {}, etat: {}, erreur: {} }
  const ecouteurs = new Set<() => void>()
  let vivant = false

  const publier = (patch: Partial<InstantaneDonnees>) => {
    instantane = { ...instantane, ...patch }
    for (const ecouteur of ecouteurs) ecouteur()
  }

  const abonner = (ecouteur: () => void) => {
    ecouteurs.add(ecouteur)
    vivant = true
    return () => {
      ecouteurs.delete(ecouteur)
      if (ecouteurs.size === 0) vivant = false
    }
  }

  const charger = async (famille: FamilleRuntime, langue: Langue, forcer = false) => {
    const cle = cleDonnees(famille, langue)
    if (forcer) invaliderDonnees(famille, langue)
    publier({
      etat: { ...instantane.etat, [cle]: 'chargement' },
      erreur: { ...instantane.erreur, [cle]: null },
    })
    try {
      const valeur = await chargerDonnees(famille, langue)
      if (!vivant) return
      publier({
        donnees: { ...instantane.donnees, [cle]: valeur },
        etat: { ...instantane.etat, [cle]: 'pret' },
      })
    } catch (e) {
      if (!vivant) return
      // Un seul point de journalisation pour tous les chargements silencieux.
      console.warn('[donnees-runtime] chargement impossible', { famille, langue, cause: e })
      publier({
        erreur: {
          ...instantane.erreur,
          [cle]: e instanceof Error ? e.message : 'Chargement impossible',
        },
        etat: { ...instantane.etat, [cle]: 'erreur' },
      })
    }
  }

  return { abonner, instantane: () => instantane, charger }
}
