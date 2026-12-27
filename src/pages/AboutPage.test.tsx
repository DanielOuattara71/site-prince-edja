// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

const ligne = (plateforme: string, taille: number | null, portee: number | null = null) => ({
  plateforme,
  taille,
  portee,
  dateValidation: null,
})
const page = async (donnees: Record<string, unknown>) =>
  principal(await rendrePage('/a-propos', donnees)).replaceAll(/[\u202f\u00a0]/g, ' ')

describe('À propos', () => {
  it('audience : un seul chiffre s’affiche en grand, sans tableau ni colonne vide', async () => {
    const html = await page({ audience: [ligne('Toutes plateformes', 600000)] })
    expect(html).toContain('600 000')
    expect(html).toContain('Toutes plateformes')
    expect(html).not.toContain('<table')
    expect(html).not.toContain('Portée mensuelle')
  })

  it('audience : plusieurs plateformes remplies dans l’admin, un tableau sans colonne vide', async () => {
    const html = await page({
      audience: [ligne('Exemple A', 1000, 5000), ligne('Exemple B', 2000)],
    })
    expect(html).toContain('<table')
    expect(html).toContain('Portée mensuelle')
    expect(html).toContain('5 000')
    expect(html).not.toContain('Validé le')
  })

  it('garde les ancres, le formulaire et les textes d’offres venus de l’admin', async () => {
    const html = await page({
      offres: [
        { id: 'o2', ordre: 2, traduction: { titre: 'Offre deux' } },
        { id: 'o1', ordre: 1, traduction: { titre: 'Offre une', texte: 'Texte de l’offre une.' } },
      ],
    })
    for (const ancre of ['parcours', 'engagements', 'audience', 'offres', 'collaborer']) {
      expect(html).toContain(`id="${ancre}"`)
      expect(html).toContain(`href="#${ancre}"`)
    }
    expect(html).toContain('<form')
    expect(html).toContain('Texte de l’offre une.')
    expect(html.indexOf('Offre une')).toBeLessThan(html.indexOf('Offre deux'))
  })
})
