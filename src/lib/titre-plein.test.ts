import { expect, it } from 'vitest'
import { largeurTitre } from '@/lib/titre-plein'

it('donne la largeur mesurée dans la police, accents compris', () => {
  expect(largeurTitre('Edja Shop', true)).toBeCloseTo(4.008, 2)
  expect(largeurTitre('Kôwê', true)).toBeCloseTo(2.082, 2)
  expect(largeurTitre('Baobabé', true)).toBeCloseTo(3.305, 2)
})

it('un nom de plusieurs mots passe à la ligne : seul le mot le plus long compte', () => {
  expect(largeurTitre('Le Baobabé')).toBeCloseTo(largeurTitre('Baobabé'), 5)
})

it('un signe inconnu prend une largeur prudente, jamais zéro', () => {
  expect(largeurTitre('漢')).toBeGreaterThan(0.5)
  expect(largeurTitre('')).toBeGreaterThan(0)
})
