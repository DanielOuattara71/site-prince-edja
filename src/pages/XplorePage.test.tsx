// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { image } from '@/serveur/instantane-essai'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

const MEDIAS = 'https://res.cloudinary.com/amtflrwz/image/upload/prince-edja/medias/'
const ZEBRES = 'becc5d32-62cd-47cf-be35-e47f7449625e'
const ELEPHANT = 'ae7fa516-bbec-4088-9887-ac6bbb08bef5'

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
const episode = (n: number, url = `https://media.test/film-${n}.jpg`) => ({
  id: `film-${n}`,
  slug: `film-${n}`,
  numero: `0${n}`,
  projetId: 'xplore',
  illustrations: [],
  image: { ...image(`film-${n}`), url },
  traduction: { slug: `film-${n}`, titre: `Film ${n}`, lieu: `Lieu ${n}`, pitch: `Pitch ${n}` },
})
const etape = (n: number) => ({
  id: `etape-${n}`,
  slug: `film-${n}`,
  latitude: 5 + n / 10,
  longitude: -4,
  episodeId: `film-${n}`,
  traduction: { slug: `film-${n}`, nom: `Lieu ${n}` },
})
/** Une saison de sept films, le dernier en tête comme dans l'API. */
const saison = {
  projets: [projet],
  episodes: [7, 6, 5, 4, 3, 2, 1].map((n) =>
    n === 6 ? episode(n, MEDIAS + ZEBRES) : n === 1 ? episode(n, MEDIAS + ELEPHANT) : episode(n),
  ),
  destinations: [7, 6, 5, 4, 3, 2, 1].map(etape),
}
const page = async (chemin: string, donnees: Record<string, unknown> = saison) =>
  principal(await rendrePage(chemin, donnees)).replaceAll('\u00a0', ' ')

describe('X’PLORE', () => {
  it('les nombres écrits suivent le contenu de l’admin', async () => {
    const xplore = await page('/xplore')
    expect(xplore).toMatch(/Sept routes/)
    expect(xplore).toContain('Saison 1 · Sept épisodes de 26 minutes')
    expect(xplore).toContain('Sept étapes, une saison')
    expect(xplore).toContain('Les sept étapes de la saison')
    expect(await page('/xplore/film-2')).toContain('regroupe les sept étapes de la saison')
    expect(await page('/')).toContain('Sept épisodes X’PLORE')
  })

  it('l’album va du film 01 au dernier, comme la carte, et compte à partir de 01', async () => {
    const xplore = await page('/xplore')
    const album = xplore.slice(xplore.indexOf('Album des épisodes'), xplore.indexOf('feuilleter'))
    expect([...album.matchAll(/Film (0\d) ·/g)].map((m) => m[1])).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
    ])
    expect(xplore).toContain('Scroll pour feuilleter')
  })

  it('aucune photo hors sujet ni image vide, une vraie photo reste affichée', async () => {
    for (const chemin of [
      '/',
      '/xplore',
      '/xplore/film-6',
      '/xplore/film-1',
      '/destinations/film-6',
    ]) {
      const html = await page(chemin)
      expect(html, chemin).not.toMatch(new RegExp(`${ZEBRES}|${ELEPHANT}`))
      expect(html, chemin).not.toMatch(/<img[^>]* src=""/)
    }
    expect(await page('/xplore')).toContain('film-7.jpg')
    // Le dernier film sans photo : la mention est dite, l'accueil et la boutique tiennent aussi.
    const sixFilms = { ...saison, episodes: saison.episodes.slice(1) }
    expect(await page('/xplore', sixFilms)).toContain('Photo à venir')
    for (const chemin of ['/', '/boutique'])
      expect(await page(chemin, sixFilms), chemin).not.toMatch(new RegExp(ZEBRES))
  })

  it('le fil d’Ariane des fiches porte le vrai titre, et la photo n’est pas sous un voile opaque', async () => {
    for (const [chemin, titre] of [
      ['/xplore/film-2', 'Film 2'],
      ['/destinations/film-2', 'Lieu 2'],
    ] as const) {
      const html = await page(chemin)
      expect(html).toContain(`<span aria-current="page">${titre}</span>`)
      expect(html).toContain('film-2.jpg')
      expect(html).not.toContain('overlay-cinema')
    }
  })
})
