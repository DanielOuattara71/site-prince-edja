import { expect, it } from 'vitest'
import { datePartielleLueSchema } from '@/api/schemas/communs'

/** Les parutions de l'ancien site ont une date en toutes lettres : leur fiche ne s'ouvrait pas. */
it.each([
  ['2024', '2024'],
  ['2025-07-01', '2025-07-01'],
  ['01 juillet 2025', '2025-07-01'],
  ['1er août 2025', '2025-08-01'],
  ['mars 2025', '2025-03'],
  ['bientôt', null],
])('%s → %s', (brut, attendu) => {
  expect(datePartielleLueSchema.parse(brut)).toBe(attendu)
})
