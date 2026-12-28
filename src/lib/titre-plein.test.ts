import { expect, it } from 'vitest'
import { largeurTitre, lignesGrandTitre } from '@/lib/titre-plein'

it('donne la largeur mesurée dans la police, accents compris', () => {
  expect(largeurTitre('Edja Shop', 1)).toBeCloseTo(4.008, 2)
  expect(largeurTitre('Kôwê', 1)).toBeCloseTo(2.082, 2)
  expect(largeurTitre('Baobabé', 1)).toBeCloseTo(3.305, 2)
})

it('un nom de plusieurs mots passe à la ligne : seul le mot le plus long compte', () => {
  expect(largeurTitre('Le Baobabé')).toBeCloseTo(largeurTitre('Baobabé'), 5)
})

it('un signe inconnu prend une largeur prudente, jamais zéro', () => {
  expect(largeurTitre('漢')).toBeGreaterThan(0.5)
  expect(largeurTitre('')).toBeGreaterThan(0)
})

const LONG =
  'Sur les traces des derniers piroguiers de la lagune Ébrié : mémoires, chants et gestes d’un fleuve qui change de visage'

it('un titre court garde sa taille, un titre long tient dans le nombre de lignes demandé', () => {
  expect(largeurTitre('Carnets de la lagune', 6)).toBeCloseTo(largeurTitre('Carnets'), 5)
  // Sans limite, son mot le plus long décide : 15 lignes géantes sur téléphone.
  expect(largeurTitre(LONG, 6)).toBeGreaterThan(largeurTitre(LONG) * 1.5)
  expect(largeurTitre(LONG, 6)).toBeGreaterThanOrEqual(largeurTitre(LONG, 1) / 6)
  expect(largeurTitre(LONG, 6)).toBeLessThan(largeurTitre(LONG, 1) / 4)
})

it('au-delà d’une certaine longueur, « une ligne » devient plusieurs lignes', () => {
  expect(lignesGrandTitre('Six routes. Six histoires.')).toBe(1)
  expect(lignesGrandTitre(LONG)).toBe(3)
})
