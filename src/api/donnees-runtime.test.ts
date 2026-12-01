import { beforeEach, describe, expect, it, vi } from 'vitest'
import { chargerDonnees, invaliderDonnees } from '@/api/donnees-runtime'

const produitListe = {
  type: 'bijou',
  slug: 'kowe',
  nom: 'Kôwê',
  reference: '10',
  image: { url: 'https://images.test/kowe.jpg', alt: '', largeur: 900, hauteur: 1125, declinaisons: [] },
  categorie: null,
  varianteIds: ['variante-1'],
  prixAffiche: null,
  prixConfirme: false,
  ancienPrix: null,
  disponible: true,
}

const fiche = {
  ...produitListe,
  histoire: 'Histoire live',
  culture: 'Unité',
  galerie: [],
  variantes: [
    {
      id: 'variante-1',
      libelle: null,
      matiere: null,
      taille: null,
      prix: null,
      ancienPrix: null,
      disponible: true,
    },
  ],
  createur: null,
}

function json(data: unknown) {
  return { ok: true, status: 200, json: async () => data } as Response
}

beforeEach(() => {
  invaliderDonnees('produits', 'fr')
  invaliderDonnees('produits', 'en')
  vi.unstubAllGlobals()
})

describe('chargement API runtime des produits', () => {
  it('charge la liste puis les fiches et garde varianteIds de la liste', async () => {
    const fetchSimule = vi
      .fn()
      .mockResolvedValueOnce(json({ items: [produitListe], page: 1, totalPages: 1 }))
      .mockResolvedValueOnce(json(fiche))
    vi.stubGlobal('fetch', fetchSimule)

    const produits = await chargerDonnees<Array<typeof fiche>>('produits', 'fr')

    expect(produits).toHaveLength(1)
    expect(produits[0].histoire).toBe('Histoire live')
    expect(produits[0].varianteIds).toEqual(['variante-1'])
    expect(fetchSimule).toHaveBeenCalledTimes(2)
    expect(String(fetchSimule.mock.calls[0][0])).toContain('langue=fr')
  })

  it('met en cache 60 s par famille et par langue', async () => {
    const fetchSimule = vi.fn().mockResolvedValue(json({ items: [], page: 1, totalPages: 1 }))
    vi.stubGlobal('fetch', fetchSimule)

    await chargerDonnees('produits', 'fr')
    await chargerDonnees('produits', 'fr')
    await chargerDonnees('produits', 'en')

    // 1 appel FR + 1 appel EN ; le second FR vient du cache.
    expect(fetchSimule).toHaveBeenCalledTimes(2)
  })

  it('ne met pas en cache une erreur et permet un nouveau essai', async () => {
    const fetchSimule = vi
      .fn()
      .mockRejectedValueOnce(new Error('API down'))
      .mockResolvedValue(json({ items: [], page: 1, totalPages: 1 }))
    vi.stubGlobal('fetch', fetchSimule)

    await expect(chargerDonnees('produits', 'fr')).rejects.toThrow('API down')
    const produits = await chargerDonnees<unknown[]>('produits', 'fr')

    expect(produits).toEqual([])
    expect(fetchSimule).toHaveBeenCalledTimes(2)
  })
})
