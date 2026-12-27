// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { article, image } from '@/serveur/instantane-essai'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

const projet = {
  id: 'xplore',
  slug: 'xplore-cote-divoire',
  titre: 'X’PLORE',
  ordre: 1,
  format: 'Série',
  avancement: 'disponible',
  template: 'film',
  image: null,
  cible: { type: 'page', cle: 'xplore' },
  traduction: { slug: 'xplore-cote-divoire', titre: 'X’PLORE', accroche: 'Série' },
}
const episode = (n: number) => ({
  id: `film-${n}`,
  slug: `film-${n}`,
  numero: `0${n}`,
  projetId: 'xplore',
  illustrations: [],
  image: image(`film-${n}`),
  traduction: { slug: `film-${n}`, titre: `Film ${n}`, lieu: `Lieu ${n}`, pitch: `Pitch ${n}` },
})
const tuile = (nom: string, ordre: number, chemin: string) => ({
  id: nom,
  emplacement: 'accueil',
  image: image(nom),
  cible: null,
  lienExterne: null,
  ratio: '16/10',
  parallaxe: null,
  ordre,
  traduction: { etiquette: null, titre: nom, legende: chemin },
})
const donnees = {
  projets: [projet],
  episodes: [2, 1].map(episode),
  articles: ['un', 'deux', 'trois'].map((slug) => article(slug)),
  galerie: [tuile('vue-film-1', 0, '/xplore/film-1'), tuile('portrait', 1, '/a-propos')],
  'photos-fixes': [
    {
      cle: 'accueil.portrait',
      libelle: 'Portrait',
      formatConseille: null,
      image: image('portrait'),
    },
  ],
}
const accueil = async (contenu: Record<string, unknown> = donnees) =>
  principal(await rendrePage('/', contenu)).replaceAll('\u00a0', ' ')
const fois = (html: string, morceau: string) => html.split(morceau).length - 1

describe('Accueil', () => {
  it('l’article à la une n’est pas répété dans le journal', async () => {
    const html = await accueil()
    expect(fois(html, 'href="/journal/un"')).toBe(1)
    expect(fois(html, 'href="/journal/deux"')).toBe(1)
    expect(fois(html, 'href="/journal/trois"')).toBe(1)
  })

  it('un seul article : la une suffit, pas de journal vide', async () => {
    const html = await accueil({ ...donnees, articles: [article('un')] })
    expect(fois(html, 'href="/journal/un"')).toBe(1)
    expect(html).not.toContain('Tous les articles')
  })

  it('le portrait n’est pas répété dans la galerie : un film sans image y prend sa place', async () => {
    const html = await accueil()
    expect(fois(html, 'alt="Exemple portrait"')).toBe(0)
    const galerie = html.slice(html.indexOf('aria-label="Galerie"'), html.indexOf('Parlons-en'))
    expect(galerie).toContain('href="/xplore/film-1"')
    expect(galerie).toContain('href="/xplore/film-2"')
    expect(galerie).toContain('film-2.jpg')
  })

  it('sans film à montrer, le portrait en double est seulement retiré', async () => {
    const html = await accueil({ ...donnees, episodes: [episode(1)] })
    const galerie = html.slice(html.indexOf('aria-label="Galerie"'), html.indexOf('Parlons-en'))
    expect(galerie).toContain('vue-film-1.jpg')
    expect(galerie).not.toContain('portrait.jpg')
  })

  it('un seul grand titre, et chaque film garde son lien, son lieu et son texte', async () => {
    const html = await accueil()
    expect(fois(html, '<h1')).toBe(1)
    expect(html).toContain('aria-label="Prince Edja"')
    for (const n of [1, 2])
      for (const morceau of [`Lieu ${n}`, `Pitch ${n}`, `href="/xplore/film-${n}"`])
        expect(html).toContain(morceau)
  })
})
