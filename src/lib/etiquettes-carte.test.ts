import { describe, expect, it } from 'vitest'
import {
  boiteEtiquette,
  boiteRepere,
  nomCourt,
  placerEtiquettes,
  REPERE,
  REPERE_MOBILE,
  recouvrement,
} from '@/lib/etiquettes-carte'

/** Les six étapes de la saison, plus une septième tout près des autres. */
const ETAPES = [
  { nom: 'N’Zi/Bouaké', lat: 7.69, lng: -5.03 },
  { nom: 'Sassandra', lat: 4.95, lng: -6.09 },
  { nom: 'Jacqueville', lat: 5.2, lng: -4.42 },
  { nom: 'Taï', lat: 5.87, lng: -7.45 },
  { nom: 'Tiassalé', lat: 5.9, lng: -4.8 },
  { nom: 'Adiaké', lat: 5.29, lng: -3.3 },
  { nom: 'Grand-Bassam', lat: 6.6, lng: -3.7 },
]

/** Pays cadré dans une largeur donnée : 6,1° de large, 6,4° de haut, marge comprise. */
const auCadre = (largeur: number, hauteur: number, echelle: number, etapes = ETAPES) =>
  etapes.map(({ nom, lat, lng }) => ({
    nom,
    x: largeur / 2 + (lng + 5.55) * echelle,
    y: hauteur / 2 - (lat - 7.5) * echelle,
  }))

describe('étiquettes de la carte', () => {
  it.each([
    ['petit téléphone', 288, 360, 41, 6, REPERE_MOBILE],
    ['téléphone', 358, 440, 50, 6, REPERE_MOBILE],
    ['téléphone, sept étapes', 358, 440, 50, 7, REPERE_MOBILE],
    ['ordinateur', 900, 760, 100, 6, REPERE],
    ['ordinateur, sept étapes', 900, 760, 100, 7, REPERE],
  ])('%s : aucun nom ne cache un repère ni un autre nom', (_, largeur, hauteur, echelle, n, r) => {
    const points = auCadre(largeur, hauteur, echelle, ETAPES.slice(0, n))
    const cotes = placerEtiquettes(points, { largeur, hauteur }, r)
    const noms = points.map((p, i) => boiteEtiquette(p, p.nom, cotes[i]!, r))
    noms.forEach((nom, i) => {
      points.forEach((p, j) => {
        if (i !== j) expect(recouvrement(nom, boiteRepere(p, r)), `${p.nom} caché`).toBe(0)
      })
      noms.slice(i + 1).forEach((autre) => expect(recouvrement(nom, autre)).toBe(0))
      expect(nom.x1).toBeGreaterThanOrEqual(0)
      expect(nom.x2).toBeLessThanOrEqual(largeur)
    })
  })

  it('une saison de vingt étapes serrées répond vite, avec un côté pour chacune', () => {
    const serrees = Array.from({ length: 20 }, (_, i) => ({ nom: 'Étape', x: 40 * i, y: 100 }))
    const debut = performance.now()
    expect(placerEtiquettes(serrees, { largeur: 800, hauteur: 200 })).toHaveLength(20)
    expect(performance.now() - debut).toBeLessThan(500)
  })

  it('neuf étapes sur un téléphone : un nom sans place est retiré, jamais caché ni coupé', () => {
    const neuf = [
      ...ETAPES.slice(0, 6),
      { nom: 'Grand-Lahou', lat: 5.13, lng: -5.02 },
      { nom: 'Assinie-Mafia, entre…', lat: 5.12, lng: -3.28 },
      { nom: 'Man', lat: 7.41, lng: -7.55 },
    ]
    const points = auCadre(330, 400, 44, neuf)
    const cotes = placerEtiquettes(points, { largeur: 330, hauteur: 400 }, REPERE_MOBILE)
    const poses = points.flatMap((p, i) =>
      cotes[i] === 'aucun'
        ? []
        : [{ p, boite: boiteEtiquette(p, p.nom, cotes[i]!, REPERE_MOBILE) }],
    )
    expect(poses.length).toBeGreaterThanOrEqual(6)
    poses.forEach(({ p, boite }, i) => {
      const caches = points
        .filter((q) => q !== p)
        .map((q) => recouvrement(boite, boiteRepere(q, REPERE_MOBILE)))
      const heurts = poses.slice(i + 1).map((autre) => recouvrement(boite, autre.boite))
      expect(Math.max(0, ...caches, ...heurts), p.nom).toBeLessThan(80)
      expect(boite.x2, p.nom).toBeLessThanOrEqual(330)
    })
  })

  it('sans étape, aucune étiquette', () => {
    expect(placerEtiquettes([], { largeur: 300, hauteur: 300 })).toEqual([])
  })
})

it('raccourcit un nom trop long pour la carte, sans toucher aux autres', () => {
  expect(nomCourt('N’Zi/Bouaké')).toBe('N’Zi/Bouaké')
  expect(nomCourt('Assinie-Mafia, entre océan et lagune, le village des grands départs')).toBe(
    'Assinie-Mafia, entre…',
  )
  expect(nomCourt('Grand-Lahou, passe et lagune')).toBe('Grand-Lahou, passe…')
  expect(nomCourt('Anticonstitutionnellementbourg')).toBe('Anticonstitutionnelle…')
})
