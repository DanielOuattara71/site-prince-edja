import { expect, it } from 'vitest'
import { pagePublique } from './page-publique'

it('mène à la page du site où le contenu publié se voit', () => {
  const contenu = { traductions: { fr: { slug: 'kowe' } } }
  expect(pagePublique('bijoux', contenu)).toBe('/boutique/kowe')
  expect(pagePublique('articles', contenu)).toBe('/journal/kowe')
  expect(pagePublique('pages-legales', { cle: 'cgv' })).toBe('/cgv')
  expect(pagePublique('presse', {})).toBe('/presse')
  expect(pagePublique('bijoux', null)).toBe('/')
})
