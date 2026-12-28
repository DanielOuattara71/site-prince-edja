import { useCallback, useEffect, useMemo, useState } from 'react'
import { createContext, useContext } from 'react'
import { useHydrate } from '@/hooks/useHydrate'
import type { Bijou } from '@/types'

/**
 * Demande de pièces, en mode « sur demande ».
 *
 * Le CDC laisse ouvert le choix entre vente directe et demande (décision D4). En
 * attendant, la collection ne porte aucun prix validé : le visiteur constitue une
 * sélection et l'envoie à la maison, qui répond avec les disponibilités et les montants.
 * Aucun paiement n'est simulé, aucune expédition n'est promise.
 */

const CLE_STOCKAGE = 'pe_demande_pieces'
const VIDE: PieceDemandee[] = []

/** Ce que le visiteur a choisi sur la fiche. Absent quand la pièce est ajoutée depuis sa carte. */
export interface ChoixDemande {
  varianteId?: string
  libelle?: string
  quantite: number
}
export type PieceDemandee = Bijou & { choix?: ChoixDemande }

interface ContexteDemande {
  pieces: PieceDemandee[]
  nombre: number
  present: (slug: string) => boolean
  basculer: (bijou: Bijou, choix?: ChoixDemande) => void
  /** Version ou quantité changée sur la fiche d'une pièce déjà dans la sélection. */
  preciser: (slug: string, choix: ChoixDemande) => void
  retirer: (slug: string) => void
  vider: () => void
}

const Contexte = createContext<ContexteDemande | null>(null)

export function FournisseurDemande({ children }: { children: React.ReactNode }) {
  const [enregistrees, setPieces] = useState<PieceDemandee[]>(() => {
    try {
      const brutes = window.localStorage.getItem(CLE_STOCKAGE)
      return brutes ? (JSON.parse(brutes) as PieceDemandee[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(enregistrees))
    } catch {
      /* Stockage indisponible : la sélection reste valable le temps de la session. */
    }
  }, [enregistrees])

  const hydrate = useHydrate()
  const pieces = hydrate ? enregistrees : VIDE

  const basculer = useCallback((bijou: Bijou, choix?: ChoixDemande) => {
    setPieces((actuelles) =>
      actuelles.some((piece) => piece.slug === bijou.slug)
        ? actuelles.filter((piece) => piece.slug !== bijou.slug)
        : [...actuelles, choix ? { ...bijou, choix } : bijou],
    )
  }, [])

  const preciser = useCallback((slug: string, choix: ChoixDemande) => {
    setPieces((actuelles) =>
      actuelles.map((piece) => (piece.slug === slug ? { ...piece, choix } : piece)),
    )
  }, [])

  const valeur = useMemo<ContexteDemande>(
    () => ({
      pieces,
      nombre: pieces.length,
      present: (slug) => pieces.some((piece) => piece.slug === slug),
      basculer,
      preciser,
      retirer: (slug) => setPieces((actuelles) => actuelles.filter((p) => p.slug !== slug)),
      vider: () => setPieces([]),
    }),
    [pieces, basculer, preciser],
  )

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>
}

export function useDemande(): ContexteDemande {
  const contexte = useContext(Contexte)
  if (!contexte) {
    throw new Error('useDemande doit être utilisé dans FournisseurDemande.')
  }
  return contexte
}

/** Sujet de l'email de demande, lisible par la maison. */
export function sujetDemande(pieces: Bijou[]): string {
  if (pieces.length === 0) return 'Demande d’informations · Edja Shop'
  const noms = pieces.map((piece) => piece.nom).join(', ')
  return `Demande de devis · ${noms}`
}

const versionsDisponibles = (piece: PieceDemandee) => {
  const variantes = piece.commerce?.variantes ?? []
  return variantes.length > 0
    ? variantes.filter((v) => v.disponible).map((v) => v.id)
    : (piece.commerce?.varianteIds ?? [])
}

/**
 * Les `varianteIds` à transmettre au contrat (`POST /demandes`) : la version choisie sur la fiche,
 * ou toutes les versions disponibles d'une pièce ajoutée depuis sa carte. Une version épuisée
 * ferait refuser la demande entière.
 *
 * Un tableau vide signifie que la sélection ne peut pas partir par ce chemin : le panneau l'envoie
 * alors comme un message.
 */
export function varianteIdsDe(pieces: PieceDemandee[]): string[] {
  const ids = pieces.flatMap((piece) =>
    piece.choix?.varianteId ? [piece.choix.varianteId] : versionsDisponibles(piece),
  )
  return [...new Set(ids)]
}

/** Le prix à montrer dans la sélection : celui de la version choisie, une fois confirmé. */
export function prixDemande({ commerce, choix }: PieceDemandee): number | null {
  if (!commerce?.prixConfirme) return null
  const version = commerce.variantes.find((v) => v.id === choix?.varianteId)
  return version ? version.prix : commerce.prix
}

const versionAPreciser = (piece: PieceDemandee) =>
  !piece.choix?.varianteId && versionsDisponibles(piece).length > 1

/** Une ligne par pièce, lisible par la maison : nom, référence, version et quantité. */
export function lignesDemande(pieces: PieceDemandee[]): string {
  return pieces
    .map((piece) =>
      [
        `- ${piece.nom} (réf. ${piece.numero})`,
        versionAPreciser(piece) ? 'version à préciser' : piece.choix?.libelle,
        `quantité ${piece.choix?.quantite ?? 1}`,
      ]
        .filter(Boolean)
        .join(', '),
    )
    .join('\n')
}

/** Seulement les lignes que la liste des versions ne suffit pas à dire. */
export function precisionsDemande(pieces: PieceDemandee[]): string {
  return lignesDemande(
    pieces.filter(
      (piece) =>
        versionAPreciser(piece) || piece.choix?.libelle || (piece.choix?.quantite ?? 1) > 1,
    ),
  )
}

/** Ouverture du client de messagerie avec la sélection prête à envoyer. */
export function envoyerDemande(pieces: PieceDemandee[], email: string, donnees?: FormData) {
  const lignes = lignesDemande(pieces)
  const expediteur = donnees
    ? [
        '',
        `Nom : ${String(donnees.get('nom') ?? '').trim()}`,
        `E-mail : ${String(donnees.get('email') ?? '').trim()}`,
        String(donnees.get('message') ?? '').trim(),
      ]
        .filter((ligne) => ligne !== '')
        .join('\n')
    : ''
  const corps = encodeURIComponent(
    `Bonjour,\n\nJe souhaite obtenir des informations sur les pièces suivantes :\n${lignes || '- (aucune pièce sélectionnée)'}\n${expediteur}\n\nMerci d'indiquer les disponibilités, les matières et les délais.\n\n`,
  )
  window.location.href = `mailto:${email}?subject=${encodeURIComponent(sujetDemande(pieces))}&body=${corps}`
}
