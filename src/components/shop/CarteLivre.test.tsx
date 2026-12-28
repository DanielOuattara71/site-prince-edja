// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { produit } from '@/serveur/instantane-essai'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

it('un livre publié ouvre sa fiche et n’est jamais présenté comme fictif', async () => {
  const produits = [
    produit('recit', { type: 'livre', nom: 'Le récit', culture: null }),
    produit('carnet', { type: 'livre', nom: 'Le carnet', culture: null, prixConfirme: false }),
  ]
  const html = principal(await rendrePage('/boutique', { produits }))
  expect(html).not.toMatch(/fictif|maquette/i)
  expect(html).toMatch(/<a [^>]*href="\/boutique\/recit"/)
  expect(html).toContain('alt="Couverture du livre Le récit"')
  expect(html).toContain('Sur demande')
})

it('un bijou sans culture renseignée garde une description d’image complète', async () => {
  const html = principal(
    await rendrePage('/boutique', { produits: [produit('perle', { culture: null })] }),
  )
  expect(html).toContain('alt="Bijou Pièce perle"')
})
