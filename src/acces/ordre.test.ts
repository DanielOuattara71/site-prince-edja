import { describe, expect, it, vi } from 'vitest'
import { apres } from '@/acces/ordre'
import { image, instantane } from '@/serveur/instantane-essai'

/**
 * L'API publique classe chaque liste par date de modification. Le site, lui, suit l'ordre réglé
 * dans l'admin et le numéro des films : corriger une faute dans un contenu ne le fait pas remonter.
 */
vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')
const { appliquerInstantane } = await import('@/acces/source')
const projets = await import('@/acces/projets')
const preuves = await import('@/acces/preuves')

const classe = (nom: string, ordre: number | null) => ({
  id: nom,
  slug: nom,
  ordre,
  image: image(nom),
  traduction: { slug: nom, titre: nom, nom, accroche: '', intention: '' },
})
const episode = (numero: string) => ({
  ...classe(`film-${numero}`, null),
  numero,
  projetId: 'xplore',
  illustrations: [],
})
const etape = (nom: string, episodeId: string | null) => ({
  ...classe(nom, null),
  latitude: 5,
  longitude: -4,
  episodeId,
})

const villes = [classe('troisieme', 3), classe('sans-ordre', null), classe('premiere', 1)]
// Le film 02 vient d'être corrigé : l'API le met en tête.
const episodes = [episode('02'), episode('10'), episode('01')]
const destinations = [
  etape('sans-film', null),
  etape('deux', 'film-02'),
  etape('dix', 'film-10'),
  etape('un', 'film-01'),
]

appliquerInstantane(
  instantane({
    villes,
    episodes,
    destinations,
    projets: [classe('b', 2), { ...classe('xplore-cote-divoire', 1), id: 'xplore' }],
    offres: [classe('offre-2', 2), classe('offre-1', 1)],
    univers: [classe('deux', 2), classe('un', 1)],
    presse: [classe('deux', 2), classe('un', 1)],
    jalons: [classe('deux', 2), classe('un', 1)],
    distinctions: [classe('deux', 2), classe('un', 1)],
    archive: [classe('Zaouli', null), classe('Événement', null), classe('Cacao', null)],
    'pages-projets': {
      p: { projet: classe('p', 1), episodes, destinations, villes, entrees: [], partenaires: [] },
    },
  }),
)

describe('ordre des listes', () => {
  it('projets, offres et villes suivent l’ordre de l’admin ; sans ordre, à la fin', () => {
    expect(projets.PROJETS.map((p) => p.slug)).toEqual(['xplore-cote-divoire', 'b'])
    expect(preuves.OFFRES.map((o) => o.titre)).toEqual(['offre-1', 'offre-2'])
    expect(projets.TRAVEL_CITIES.map((v) => v.nom)).toEqual(['premiere', 'troisieme', 'sans-ordre'])
  })

  it('piliers de l’accueil, presse, parcours et distinctions suivent aussi l’ordre de l’admin', () => {
    expect(preuves.UNIVERS.map((u) => u.nom)).toEqual(['un', 'deux'])
    expect(preuves.PRESS.map((p) => p.titre)).toEqual(['un', 'deux'])
    expect(preuves.MILESTONES.map((m) => m.titre)).toEqual(['un', 'deux'])
    expect(preuves.DISTINCTIONS.map((d) => d.titre)).toEqual(['un', 'deux'])
  })

  it('l’archive, sans ordre dans l’admin, suit l’alphabet', () => {
    expect(projets.ARCHIVE.map((e) => e.titre)).toEqual(['Cacao', 'Événement', 'Zaouli'])
  })

  it('les étapes de la carte portent le numéro de leur film, dans cet ordre', () => {
    const lues = projets.DESTINATIONS.map((d) => [d.numero, d.nom])
    expect(lues).toEqual([
      ['01', 'un'],
      ['02', 'deux'],
      ['10', 'dix'],
      [undefined, 'sans-film'],
    ])
  })

  it('le dernier film reste en tête, même quand un autre vient d’être corrigé', () => {
    expect(projets.EPISODES_XPLORE.map((e) => e.numero)).toEqual(['10', '02', '01'])
  })

  it('la page d’un projet suit les mêmes règles', () => {
    const page = projets.pageProjet('p')!
    expect(page.episodes.map((e) => e.numero)).toEqual(['01', '02', '10'])
    expect(page.destinations.map((d) => d.numero)).toEqual(['01', '02', '10', undefined])
    expect(page.villes.map((v) => v.nom)).toEqual(['premiere', 'troisieme', 'sans-ordre'])
  })
})

describe('apres', () => {
  const liste = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }]
  it('donne le contenu suivant, et revient au premier après le dernier', () => {
    expect(apres(liste, 'a')?.slug).toBe('b')
    expect(apres(liste, 'c')?.slug).toBe('a')
  })
  it('ne propose rien quand le contenu est seul, inconnu ou sans adresse', () => {
    expect(apres([{ slug: 'a' }], 'a')).toBeUndefined()
    expect(apres(liste, 'z')).toBeUndefined()
    expect(apres(liste)).toBeUndefined()
  })
})
