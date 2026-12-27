import { describe, expect, it } from 'vitest'
import {
  boiteEtiquette,
  boiteRepere,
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

  it('sans étape, aucune étiquette', () => {
    expect(placerEtiquettes([], { largeur: 300, hauteur: 300 })).toEqual([])
  })
})
