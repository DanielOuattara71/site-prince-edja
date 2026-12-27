import { expect, it } from 'vitest'
import { placesMagazine } from '@/lib/magazine'

const grandes = (total: number) =>
  placesMagazine(total).flatMap((place, i) => (place.grande ? [i + 1] : []))

it('dix pièces : quatre moyennes, puis deux rangées avec une grande image', () => {
  expect(placesMagazine(10)).toHaveLength(10)
  expect(grandes(10)).toEqual([7, 8])
})

it('une rangée incomplète reste en taille moyenne : jamais une grande image seule', () => {
  expect(grandes(3)).toEqual([])
  expect(grandes(6)).toEqual([])
  expect(grandes(9)).toEqual([7])
  expect(placesMagazine(0)).toEqual([])
})

it('le motif reprend au-delà de dix, pour les écrans larges à 24 produits', () => {
  expect(placesMagazine(24)).toHaveLength(24)
  expect(grandes(24)).toEqual([7, 8, 17, 18])
})
