// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { image } from '@/serveur/instantane-essai'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

/** Ce que l'éditeur de l'admin sait écrire (contrat § 9.1) : tout doit arriver sur le site. */
const corps = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'en italique', marks: [{ type: 'italic' }] },
        {
          type: 'text',
          text: 'la boutique',
          marks: [{ type: 'link', attrs: { href: '/boutique' } }],
        },
        {
          type: 'text',
          text: 'piège',
          marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
        },
      ],
    },
    { type: 'image', attrs: { mediaId: 'photo-1' } },
    { type: 'image', attrs: { mediaId: 'photo-retiree' } },
  ],
}
const mediasCorps = { 'photo-1': { ...image('marche'), alt: 'Étal au marché' } }

const verifier = (html: string) => {
  expect(html).toContain('<em>en italique</em>')
  expect(html).toMatch(/<a [^>]*href="\/boutique"[^>]*>la boutique<\/a>/)
  expect(html).not.toContain('javascript:')
  expect(html).toMatch(/<img [^>]*alt="Étal au marché"/)
}

describe('Textes mis en forme dans l’admin', () => {
  it('article : italique, lien interne et photo du texte', async () => {
    const articles = [
      {
        id: 'a1',
        slug: 'marche',
        titre: 'Le marché',
        image: null,
        publieLe: '2026-12-01T00:00:00.000Z',
        traduction: { slug: 'marche', titre: 'Le marché', corps },
        mediasCorps,
      },
    ]
    verifier(principal(await rendrePage('/journal/marche', { articles })))
  })

  it('page légale : les mêmes éléments', async () => {
    const legales = [
      {
        id: 'l1',
        cle: 'mentions-legales',
        traduction: { titre: 'Mentions légales', corps },
        mediasCorps,
      },
    ]
    verifier(principal(await rendrePage('/mentions-legales', { 'pages-legales': legales })))
  })

  const projet = (champs: Record<string, unknown>, textes: Record<string, unknown>) => {
    const p = {
      id: 'p1',
      slug: 'essai',
      titre: 'Essai',
      format: 'Documentaire',
      avancement: 'disponible',
      template: 'film',
      image: null,
      cible: null,
      traduction: { slug: 'essai', titre: 'Essai', accroche: 'Accroche', ...textes },
      ...champs,
    }
    const listes = { episodes: [], destinations: [], villes: [], entrees: [] }
    const partenaires = [{ id: 'x', titre: 'Maison Essai', traduction: { nom: 'Maison Essai' } }]
    return {
      projets: [p],
      'pages-projets': { essai: { projet: p, ...listes, partenaires } },
    }
  }

  it('projet : présentation, festivals et partenaires, sauf les blocs masqués', async () => {
    const textes = { contenu: corps, festivals: 'Festival de Taï' }
    const html = principal(await rendrePage('/projets/essai', projet({ mediasCorps }, textes)))
    verifier(html)
    expect(html).toContain('Festival de Taï')
    expect(html).toContain('Maison Essai')
    expect(html).not.toContain('Projet en préparation')

    const masques = { mediasCorps, blocsMasques: ['synopsis', 'festivals', 'partenaires'] }
    const sans = principal(await rendrePage('/projets/essai', projet(masques, textes)))
    for (const absent of ['en italique', 'Festival de Taï', 'Maison Essai'])
      expect(sans).not.toContain(absent)
  })

  it('projet : une présentation vide n’affiche pas de titre seul', async () => {
    const vide = { contenu: { type: 'doc', content: [{ type: 'paragraph' }] } }
    const html = principal(await rendrePage('/projets/essai', projet({}, vide)))
    expect(html).not.toContain('Présentation')
  })

  it('film : textes longs, durée et bande-annonce, seulement s’ils sont remplis', async () => {
    const film = (champs: Record<string, unknown>, textes: Record<string, unknown>) => ({
      episodes: [
        {
          id: 'e1',
          slug: 'film',
          numero: '01',
          titre: 'Film',
          illustrations: [],
          image: null,
          traduction: { slug: 'film', titre: 'Film', lieu: 'Taï', pitch: 'Résumé', ...textes },
          ...champs,
        },
      ],
    })
    const plein = film(
      { trailerUrl: 'https://exemple.org/video', dureeMinutes: 26 },
      { synopsisLong: 'Le long récit.', noteIntention: 'Pourquoi ce film.', credits: 'Image : X' },
    )
    const html = principal(await rendrePage('/xplore/film', plein))
    for (const attendu of [
      'Synopsis',
      'Le long récit.',
      'Pourquoi ce film.',
      'Image\u00a0: X',
      '26 min',
    ])
      expect(html).toContain(attendu)
    expect(html).toContain('href="https://exemple.org/video"')
    expect(html).not.toContain('Making-of')

    const nu = principal(await rendrePage('/xplore/film', film({}, {})))
    for (const absent of ['Synopsis', 'bande-annonce']) expect(nu).not.toContain(absent)
    expect(nu).not.toMatch(/\d min\b/)
  })
})
