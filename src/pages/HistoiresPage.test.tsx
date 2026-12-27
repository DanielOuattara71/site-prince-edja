// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { image } from '@/serveur/instantane-essai'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

const MEDIAS = 'https://res.cloudinary.com/amtflrwz/image/upload/prince-edja/medias/'
const VISUEL_D_ATTENTE = `${MEDIAS}63de3c78-2edd-4307-a92a-41d350683322`
const PLAGE = `${MEDIAS}11fbc4e4-ce8c-442a-a96b-d59acdf39985`

const projet = (slug: string, ordre: number, champs: Record<string, unknown> = {}) => ({
  id: slug,
  slug,
  titre: slug,
  ordre,
  format: 'Documentaire',
  avancement: 'en_preparation',
  template: 'film',
  image: null,
  cible: null,
  traduction: { slug, titre: slug, accroche: 'Projet annoncé par le CDC.' },
  ...champs,
})
const projets = [
  projet('archive-dafrique', 4, { template: 'bibliotheque' }),
  projet('route-du-masa', 3),
  projet('taste-and-travel', 2, {
    avancement: 'disponible',
    image: { ...image('a'), url: PLAGE },
    cible: { type: 'page', cle: 'taste-and-travel' },
  }),
  projet('xplore-cote-divoire', 1, {
    avancement: 'disponible',
    image: { ...image('b'), url: VISUEL_D_ATTENTE },
    cible: { type: 'page', cle: 'xplore' },
  }),
]
const episodes = [
  {
    id: 'e4',
    slug: 'la-foret-debout',
    numero: '04',
    projetId: 'xplore-cote-divoire',
    illustrations: [],
    image: image('foret-de-tai'),
    traduction: { slug: 'la-foret-debout', titre: 'La Forêt debout', lieu: 'Taï', pitch: '' },
  },
]

describe('Histoires', () => {
  it('met en avant les projets disponibles, puis ceux en préparation, dans l’ordre de l’admin', async () => {
    const html = principal(await rendrePage('/histoires', { projets, episodes }))
    const liens = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1])
    expect(liens).toEqual([
      '/xplore',
      '/taste-and-travel',
      '/projets/route-du-masa',
      '/archive-afrique',
    ])
    expect(html.match(/Affiche à venir/g)).toHaveLength(2)
  })

  it('aucune image d’attente ni photo d’un autre lieu ; X’PLORE prend l’image de son film à Taï', async () => {
    const html = principal(await rendrePage('/histoires', { projets, episodes }))
    expect(html).toContain('foret-de-tai')
    expect(html).not.toContain('63de3c78')
    expect(html).not.toContain('11fbc4e4')
  })

  it('aucune note interne n’est publique', async () => {
    const pages = {
      '/histoires': 'Un documentaire en préparation.',
      '/projets/route-du-masa': 'Ils seront publiés ici.',
      '/xplore/la-foret-debout': 'La carte interactive de Côte d’Ivoire',
    }
    const donnees = {
      projets,
      episodes,
      'pages-projets': {
        'route-du-masa': {
          projet: projets[1],
          episodes: [],
          destinations: [],
          villes: [],
          entrees: [],
          partenaires: [],
        },
      },
    }
    for (const [chemin, attendu] of Object.entries(pages)) {
      const html = await rendrePage(chemin, donnees)
      expect(html, chemin).toContain(attendu)
      const visible = html.replace(/<script id="donnees[\s\S]*?<\/script>/, '')
      expect(visible, chemin).not.toMatch(
        /CDC|la maison (puis|les aura)|avec la maison|axes s’activeront/,
      )
    }
  })
})
