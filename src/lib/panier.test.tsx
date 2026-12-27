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
