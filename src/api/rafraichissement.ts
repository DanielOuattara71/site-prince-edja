/**
 * Garde l'onglet ouvert à jour : demande au serveur de pages l'instantané courant (réponse mise en
 * cache par le CDN et vidée à chaque publication) et l'applique d'un bloc s'il a changé.
 *
 * En cas d'échec, ce qui est affiché reste affiché : jamais une page vide.
 */
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'
import {
  appliquerInstantane,
  instantaneCourant,
  SOURCE_API,
  type Instantane,
} from '@/acces/source'
import type { Langue } from '@/i18n/dictionnaire'
import { adresseApi } from '@/lib/formulaire'

/** Entre deux vérifications pendant la navigation. */
const INTERVALLE_MS = 30_000
const DELAI_MS = 15_000

interface Etat {
  enCours: boolean
  erreur: boolean
}
let etat: Etat = { enCours: false, erreur: false }
const ecouteurs = new Set<() => void>()
function publier(suivant: Etat) {
  etat = suivant
  for (const ecouteur of ecouteurs) ecouteur()
}

let verifieLe = Date.now()
let enVol: { langue: Langue; promesse: Promise<void> } | null = null

/** Adresse de l'instantané. Le serveur de développement n'a pas de serveur de pages : l'API. */
const adresse = (langue: Langue): string =>
  import.meta.env.DEV
    ? `${adresseApi()}/public/api/v1/instantane?langue=${langue}`
    : `${import.meta.env.BASE_URL}donnees.json?langue=${langue}`

export async function lireInstantane(langue: Langue): Promise<Instantane> {
  const reponse = await fetch(adresse(langue), { signal: AbortSignal.timeout(DELAI_MS) })
  if (!reponse.ok) throw new Error(`Données du site : ${reponse.status}`)
  return (await reponse.json()) as Instantane
}

export function rafraichir(langue: Langue): Promise<void> {
  if (!SOURCE_API) return Promise.resolve()
  if (enVol?.langue === langue) return enVol.promesse
  const demande = { langue, promesse: Promise.resolve() }
  demande.promesse = (async () => {
    publier({ enCours: true, erreur: false })
    try {
      const lu = await lireInstantane(langue)
      // Une autre langue a été demandée entre-temps : sa réponse seule compte.
      if (enVol !== demande) return
      const actuel = instantaneCourant()
      if (!actuel || actuel.langue !== lu.langue || actuel.empreinte !== lu.empreinte || !lu.empreinte)
        appliquerInstantane(lu)
      verifieLe = Date.now()
      publier({ enCours: false, erreur: false })
    } catch (cause) {
      if (enVol !== demande) return
      console.warn('[données] vérification impossible', cause)
      publier({ enCours: false, erreur: true })
    } finally {
      if (enVol === demande) enVol = null
    }
  })()
  enVol = demande
  return demande.promesse
}

/** À poser une fois : vérifie au changement de langue, de page, et au retour sur l'onglet. */
export function useRafraichissement(langue: Langue): void {
  const { pathname } = useLocation()
  useEffect(() => {
    if (!SOURCE_API) return
    const verifier = () => {
      if (document.visibilityState === 'hidden') return
      const autreLangue = instantaneCourant()?.langue !== langue
      if (autreLangue || Date.now() - verifieLe >= INTERVALLE_MS) void rafraichir(langue)
    }
    verifier()
    document.addEventListener('visibilitychange', verifier)
    return () => document.removeEventListener('visibilitychange', verifier)
  }, [langue, pathname])
}

const lireEtat = () => etat
const AU_REPOS: Etat = { enCours: false, erreur: false }
export const useEtatDonnees = (): Etat =>
  useSyncExternalStore(
    (ecouteur) => {
      ecouteurs.add(ecouteur)
      return () => ecouteurs.delete(ecouteur)
    },
    lireEtat,
    () => AU_REPOS,
  )

/** Le serveur a déjà cherché le contenu de la page d'arrivée : inutile de le redemander. */
const PREMIERE_PAGE = typeof window === 'undefined' ? null : window.location.pathname

/**
 * Contenu introuvable après un clic : il a pu être publié depuis l'ouverture de l'onglet. Rend
 * `true` le temps de le vérifier, pour ne pas annoncer « introuvable » à tort.
 */
export function useVerificationAbsence(absent: boolean, langue: Langue): boolean {
  const { pathname } = useLocation()
  const [verifie, setVerifie] = useState<string | null>(PREMIERE_PAGE)
  const aVerifier = SOURCE_API && absent && PREMIERE_PAGE !== null && verifie !== pathname
  useEffect(() => {
    if (!aVerifier) return
    let vivant = true
    void rafraichir(langue).then(() => {
      if (vivant) setVerifie(pathname)
    })
    return () => {
      vivant = false
    }
  }, [aVerifier, langue, pathname])
  return aVerifier
}
