import { createContext, useContext } from 'react'
import type { Bijou, CommerceBijou, VarianteBijou } from '@/types'

/**
 * Panier d'achat (contrat 1.14.0) — distinct du système « demande » (devis) qui reste en place
 * pour les pièces sans prix confirmé. Le panier ne stocke que des références : un `varianteId`
 * par ligne (l'API recalcule le prix au moment de la commande), jamais un prix cuisiné côté
 * navigateur. Le montant affiché ici est indicatif.
 *
 * Ce fichier ne contient que le contexte, le hook et les types : le fournisseur vit dans
 * `panier.tsx` pour ne pas casser le fast refresh (react/only-export-components).
 */

export interface LignePanier {
  slug: string
  varianteId: string
  nom: string
  /** Taille ou matière choisie ; vide quand la pièce n'a qu'une version. */
  option?: string
  quantite: number
  /** Prix indicatif affiché ; l'API fait foi. */
  prixIndicatif: number | null
  image: string
}

export interface ContextePanier {
  lignes: LignePanier[]
  nombre: number
  totalIndicatif: number
  ajouter: (bijou: Bijou, quantite: number, varianteId?: string) => void
  /** Une ligne est identifiée par sa variante : deux tailles d'une pièce sont deux lignes. */
  retirer: (varianteId: string) => void
  changerQuantite: (varianteId: string, quantite: number) => void
  vider: () => void
  /** Prix relu auprès de l'API ; `null` : la pièce n'est plus achetable. */
  actualiserPrix: (slug: string, commerce: CommerceBijou | undefined) => void
}

/** « Laiton · M », ou le libellé de l'admin quand ni la matière ni la taille ne sont dites. */
export const nomVariante = (v: VarianteBijou): string =>
  [v.matiere, v.taille].filter(Boolean).join(' · ') || v.libelle || ''

/** Prix d'une variante : le sien, sinon celui de la pièce ; `null` si elle ne s'achète plus. */
export function prixVariante(commerce: CommerceBijou | undefined, id: string): number | null {
  if (!commerce?.prixConfirme || !commerce.disponible) return null
  if (commerce.variantes.length === 0) return commerce.prix
  const variante = commerce.variantes.find((v) => v.id === id)
  return variante?.disponible ? variante.prix : null
}

export const ContextePanierReact = createContext<ContextePanier | null>(null)

/** Une pièce est achetable quand elle a un prix confirmé et au moins une variante publiée. */
export function achetable(bijou: Bijou): boolean {
  const c = bijou.commerce
  return Boolean(c?.prixConfirme && c.prix != null && c.disponible && c.varianteIds.length > 0)
}

export function usePanier(): ContextePanier {
  const contexte = useContext(ContextePanierReact)
  if (!contexte) throw new Error('usePanier doit être utilisé dans FournisseurPanier.')
  return contexte
}
