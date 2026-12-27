import { globSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

/**
 * Anton, en capitales : une lettre accentuée monte à 1,11 em au-dessus de la ligne de base (mesuré
 * dans la police). Sous cet interligne, l'accent recouvre la ligne du dessus.
 */
const HAUTEUR_ACCENT = 1.11

const css = readFileSync('src/styles/globals.css', 'utf8')
const sources = globSync('src/**/*.tsx').filter((f) => !f.includes('.test.'))

it('laisse passer les accents entre deux lignes de titre, à toutes les tailles', () => {
  for (const taille of ['display-xl', 'display-lg', 'heading-md', 'heading-sm']) {
    const interligne = Number(
      new RegExp(`--text-${taille}--line-height: ([\\d.]+);`).exec(css)?.[1] ?? 0,
    )
    expect(interligne, taille).toBeGreaterThan(HAUTEUR_ACCENT)
  }
})

it('aucun titre ne resserre son interligne à la main', () => {
  const fautes = sources.flatMap((fichier) =>
    [...readFileSync(fichier, 'utf8').matchAll(/<(?:h[1-4]|Tag|Titre|TextRevealLines)\b[^>]*>/g)]
      .map((m) => m[0])
      .filter((balise) => balise.includes('font-display') && /leading-/.test(balise))
      .map((balise) => `${fichier} : ${balise.slice(0, 120)}`),
  )
  expect(fautes).toEqual([])
})

it('un titre coupé (masque ou points de suspension) garde la place de ses accents', () => {
  const fautes = sources.flatMap((fichier) =>
    [...readFileSync(fichier, 'utf8').matchAll(/className="([^"]*)"/g)]
      .map((m) => m[1] ?? '')
      .filter((c) => c.includes('font-display') && /\b(truncate|line-clamp-)/.test(c))
      .filter((c) => !c.includes('place-accents'))
      .map((c) => `${fichier} : ${c.slice(0, 120)}`),
  )
  expect(fautes).toEqual([])
})
