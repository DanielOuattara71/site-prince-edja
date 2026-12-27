import { useEffect, useMemo, useState } from 'react'
import { useHydrate } from '@/hooks/useHydrate'
import type { ContextePanier, LignePanier } from './panier-contexte'
import { ContextePanierReact, nomVariante, prixVariante } from './panier-contexte'

/** Fournisseur du panier d'achat — voir `panier-contexte.ts` pour le contrat. */

const CLE_STOCKAGE = 'pe_panier_achat'
const VIDE: LignePanier[] = []

export function FournisseurPanier({ children }: { children: React.ReactNode }) {
  const [enregistrees, setLignes] = useState<LignePanier[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const brut = window.localStorage.getItem(CLE_STOCKAGE)
      return brut ? (JSON.parse(brut) as LignePanier[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(enregistrees))
    } catch {
      // Stockage indisponible (navigation privée) : le panier vit en mémoire pour la session.
    }
  }, [enregistrees])

  const hydrate = useHydrate()
  const lignes = hydrate ? enregistrees : VIDE

  const valeur = useMemo<ContextePanier>(
    () => ({
      lignes,
      nombre: lignes.reduce((n, l) => n + l.quantite, 0),
      totalIndicatif: lignes.reduce((total, l) => total + (l.prixIndicatif ?? 0) * l.quantite, 0),
      ajouter: (bijou, quantite, varianteId) => {
        const id = varianteId ?? bijou.commerce?.varianteIds[0]
        if (!id) return
        const variantes = bijou.commerce?.variantes ?? []
        const choisie = variantes.find((v) => v.id === id)
        const option = variantes.length > 1 && choisie ? nomVariante(choisie) : ''
        setLignes((actuelles) => {
          const existante = actuelles.find((l) => l.varianteId === id)
          if (existante) {
            return actuelles.map((l) =>
              l.varianteId === id ? { ...l, quantite: Math.min(99, l.quantite + quantite) } : l,
            )
          }
          return [
            ...actuelles,
            {
              slug: bijou.slug,
              varianteId: id,
              nom: bijou.nom,
              quantite: Math.min(99, Math.max(1, quantite)),
              prixIndicatif: prixVariante(bijou.commerce, id),
              ...(option ? { option } : {}),
              image: bijou.image,
            },
          ]
        })
      },
      retirer: (varianteId) =>
        setLignes((actuelles) => actuelles.filter((l) => l.varianteId !== varianteId)),
      changerQuantite: (varianteId, quantite) =>
        setLignes((actuelles) =>
          actuelles.map((l) =>
            l.varianteId === varianteId ? { ...l, quantite: Math.min(99, Math.max(1, quantite)) } : l,
          ),
        ),
      vider: () => setLignes([]),
      actualiserPrix: (slug, commerce) =>
        setLignes((actuelles) => {
          const nouvelles = actuelles.map((l) => {
            const prix = l.slug === slug ? prixVariante(commerce, l.varianteId) : l.prixIndicatif
            return prix === l.prixIndicatif ? l : { ...l, prixIndicatif: prix }
          })
          return nouvelles.some((l, rang) => l !== actuelles[rang]) ? nouvelles : actuelles
        }),
    }),
    [lignes],
  )

  return <ContextePanierReact.Provider value={valeur}>{children}</ContextePanierReact.Provider>
}
