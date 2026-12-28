import { expect, it } from 'vitest'
import { entreGuillemets, espacesFrancaises } from '@/lib/typographie'

const N = '\u00a0'

it('aucune ligne ne commence par une ponctuation, aucun guillemet ne reste seul', () => {
  expect(espacesFrancaises('Films et mémoires : la plateforme')).toBe(
    `Films et mémoires${N}: la plateforme`,
  )
  expect(espacesFrancaises('« Briser les clichés. » Et si ?')).toBe(
    `«${N}Briser les clichés.${N}» Et si${N}?`,
  )
})

it('une citation déjà entre guillemets les garde attachés au texte', () => {
  expect(entreGuillemets('« Un guide. »')).toBe(`«${N}Un guide.${N}»`)
  expect(entreGuillemets('Un guide.')).toBe(`«${N}Un guide.${N}»`)
})

it('laisse les adresses et le texte anglais intacts', () => {
  expect(espacesFrancaises('https://exemple.test/a?b=1')).toBe('https://exemple.test/a?b=1')
  expect(espacesFrancaises('What we keep: a story')).toBe('What we keep: a story')
})
