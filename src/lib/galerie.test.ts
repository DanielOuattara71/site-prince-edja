// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { principal, rendrePage } from '@/serveur/rendu-essai'
import { enRangees } from './galerie'
import { enregistrerMedias, proportionDe } from './images'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

it('remplit chaque rangée sans changer l’ordre, et ne laisse aucune photo de côté', () => {
  const photo = (proportion: number) => ({ proportion })
  const sommes = (p: number[]) =>
    enRangees(p.map(photo)).map((r) => r.photos.map((x) => x.proportion))
  expect(sommes([1.78, 1.5, 0.67, 1.5])).toEqual([
    [1.78, 1.5],
    [0.67, 1.5],
  ])
  expect(sommes([0.67, 0.67, 0.67, 0.67])).toEqual([[0.67, 0.67, 0.67, 0.67]])
  expect(sommes([2.4, 1.5])).toEqual([[2.4], [1.5]])
  expect(sommes([])).toEqual([])
})

it('une dernière rangée incomplète garde la hauteur des autres au lieu de s’étirer', () => {
  const [pleine, reste] = enRangees([1.5, 1.5, 1.05].map((proportion) => ({ proportion })))
  expect(pleine?.largeur).toBe(100)
  expect(reste?.largeur).toBe(50)
})

it('lit la proportion mesurée à l’envoi, sinon celle des photos livrées avec le site', () => {
  const url = 'https://res.cloudinary.com/x/image/upload/prince-edja/neuve'
  enregistrerMedias([{ url, largeur: 800, hauteur: 1000, declinaisons: [] }])
  expect(proportionDe(url)).toBe(0.8)
  expect(proportionDe('https://x/images_journal_afrique-multitude-de-mondes')).toBeLessThan(1)
  expect(proportionDe('https://x/inconnue')).toBe(1.5)
})

const entree = (ordre: number, titre: string | null, emplacement = 'boutique') => ({
  id: `g${ordre}`,
  emplacement,
  ratio: '21/9',
  ordre,
  tagIds: [],
  image: {
    url: `https://res.cloudinary.com/x/image/upload/g${ordre}`,
    alt: `Description ${ordre}`,
    largeur: 1000,
    hauteur: 1500,
    declinaisons: [],
  },
  traduction: { titre, legende: null, etiquette: null },
})

it('le titre d’une photo se lit sans la survoler, et une photo sans titre reste nommée', async () => {
  const html = principal(
    await rendrePage('/boutique', { galerie: [entree(0, 'Le tissage'), entree(1, null)] }),
  )
  expect(html).toMatch(/aspect-ratio:0\.667/)
  expect(html).toMatch(/<span[^>]*data-titre-photo[^>]*>Le tissage</)
  expect(html).toContain('Agrandir Description 1 en plein écran')
})

it('à l’accueil, chaque photo garde ses proportions et dit où elle mène', async () => {
  const galerie = [
    { ...entree(0, 'Taï', 'accueil'), lienExterne: 'https://exemple.test/tai' },
    entree(1, 'Sans lien', 'accueil'),
  ]
  const html = principal(await rendrePage('/', { galerie }))
  expect(html.match(/aspect-ratio:0\.667/g)).toHaveLength(2)
  expect(html).toMatch(
    /<a [^>]*href="https:\/\/exemple\.test\/tai"(?:(?!<\/a>).)*data-titre-photo[^>]*>Taï</s,
  )
  expect(html).toMatch(/data-titre-photo[^>]*>Sans lien</)
})
