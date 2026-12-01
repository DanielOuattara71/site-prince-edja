import { describe, expect, it, vi } from 'vitest'
import { cleDonnees, creerMagasin } from '@/api/magasinDonnees'

// `chargerDonnees` réel est testé séparément ; ici on vérifie le store et les abonnements.
vi.mock('@/api/donnees-runtime', () => ({
  chargerDonnees: async () => ['ok'],
  invaliderDonnees: () => {},
}))

describe('magasin sélectif', () => {
  it('clé famille:langue', () => {
    expect(cleDonnees('produits', 'fr')).toBe('produits:fr')
  })

  it('notifie les abonnés et isole les clés', async () => {
    const m = creerMagasin()
    const ecouteur = vi.fn()
    const desabonner = m.abonner(ecouteur)
    await m.charger('produits', 'fr')
    expect(ecouteur).toHaveBeenCalled()
    expect(m.instantane().donnees['produits:fr']).toEqual(['ok'])
    expect(m.instantane().donnees['produits:en']).toBeUndefined()
    desabonner()
  })
})
