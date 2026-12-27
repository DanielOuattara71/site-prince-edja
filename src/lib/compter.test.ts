import { expect, it } from 'vitest'
import { compter, majuscule } from './compter'

it('écrit le nombre en lettres, dans les deux langues', () => {
  expect(compter(6, 'fr', 'une route', 'routes')).toBe('six routes')
  expect(compter(7, 'en', 'one route', 'routes')).toBe('seven routes')
  expect(compter(1, 'fr', 'une route', 'routes')).toBe('une route')
  expect(compter(0, 'fr', 'une route', 'routes')).toBe('routes')
  expect(compter(14, 'fr', 'une route', 'routes')).toBe('14 routes')
  expect(majuscule('étapes')).toBe('Étapes')
})
