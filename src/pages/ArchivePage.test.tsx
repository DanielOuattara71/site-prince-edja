// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { image } from '@/serveur/instantane-essai'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

const entree = (slug: string, champs: Record<string, unknown> = {}) => ({
  id: slug,
  slug,
  titre: `Entrée ${slug}`,
  categorie: 'Objet',
  fiabilite: null,
  epoque: null,
  image: null,
  sources: [],
  traduction: { slug, titre: `Entrée ${slug}`, texte: '' },
  ...champs,
})
const page = async (archive: unknown[]) =>
  principal(await rendrePage('/archive-afrique', { archive }))

describe('Archive d’Afrique', () => {
  it('annonce les entrées vides sans filtre inactif ni note interne', async () => {
    const html = await page([entree('un'), entree('deux', { image: image('photo-deux') })])
    expect(html.match(/À venir/g)).toHaveLength(2)
    expect(html).toContain('photo-deux')
    expect(html).toContain('Rigueur éditoriale')
    expect(html).not.toMatch(/axes s’activeront|Époque|Thème/)
  })

  it('affiche une entrée remplie dans l’admin avec son texte et ses sources', async () => {
    const html = await page([
      entree('vide'),
      entree('pleine', {
        fiabilite: 'documentee',
        sources: [{ libelle: 'Source exemple', url: null, type: 'ecrite' }],
        traduction: { slug: 'pleine', titre: 'Entrée pleine', texte: 'Texte documenté exemple.' },
      }),
    ])
    expect(html).toContain('Texte documenté exemple.')
    expect(html).toContain('Source exemple')
    expect(html.match(/À venir/g)).toHaveLength(1)
  })
})
