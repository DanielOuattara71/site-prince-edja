import { beforeEach, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { BIJOUX } from '@/acces/boutique'
import { FournisseurPanier } from '@/lib/panier'
import { usePanier } from '@/lib/panier-contexte'

/** P16 (audit du 27/12/2026) : deux variantes d'une même pièce sont deux lignes distinctes. */
beforeEach(() => window.localStorage.clear())

it('change et retire une variante sans toucher à l’autre', () => {
  const { result } = renderHook(() => usePanier(), { wrapper: FournisseurPanier })
  act(() => result.current.ajouter(BIJOUX[0], 1, 'taille-s'))
  act(() => result.current.ajouter(BIJOUX[0], 1, 'taille-m'))
  act(() => result.current.changerQuantite('taille-s', 3))
  expect(result.current.lignes.map((l) => [l.varianteId, l.quantite])).toEqual([
    ['taille-s', 3],
    ['taille-m', 1],
  ])
  act(() => result.current.retirer('taille-s'))
  expect(result.current.lignes.map((l) => l.varianteId)).toEqual(['taille-m'])
})

it('garde la taille choisie et le prix de cette taille', () => {
  const v = (id: string, taille: string, prix: number, disponible = true) => ({
    id, taille, prix, disponible, libelle: null, matiere: null, ancienPrix: null,
  })
  const base = BIJOUX[0]
  const piece = {
    ...base,
    commerce: {
      ...base.commerce!,
      prix: 1000,
      prixConfirme: true,
      disponible: true,
      varianteIds: ['s', 'm'],
      variantes: [v('s', 'S', 1000), v('m', 'M', 3000)],
    },
  }
  const { result } = renderHook(() => usePanier(), { wrapper: FournisseurPanier })
  act(() => result.current.ajouter(piece, 1, 'm'))
  expect(result.current.lignes[0]).toMatchObject({ option: 'M', prixIndicatif: 3000 })
  // La taille M est épuisée : seule sa ligne cesse d'être achetable.
  act(() => result.current.ajouter(piece, 1, 's'))
  act(() =>
    result.current.actualiserPrix(piece.slug, {
      ...piece.commerce,
      variantes: [v('s', 'S', 1200), v('m', 'M', 3000, false)],
    }),
  )
  expect(result.current.lignes.map((l) => l.prixIndicatif)).toEqual([null, 1200])
})
