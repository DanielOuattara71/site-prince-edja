import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { instantane, produit } from '@/serveur/instantane-essai'

/** L'onglet ouvert suit les publications, sans jamais annoncer « introuvable » à tort. */
vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')
vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)
window.matchMedia = ((media: string) => ({
  media,
  matches: false,
  addEventListener() {},
  removeEventListener() {},
})) as unknown as typeof window.matchMedia

const { appliquerInstantane } = await import('@/acces/source')
const { Donnees } = await import('@/api/Donnees')
const { rafraichir } = await import('@/api/rafraichissement')
const { FournisseurLangue } = await import('@/i18n/FournisseurLangue')
const { FournisseurDemande } = await import('@/lib/demande')
const { FournisseurPanier } = await import('@/lib/panier')
const { default: ObjetPage } = await import('@/pages/ObjetPage')

let reponses: { instantane?: unknown; fiche?: unknown }
beforeEach(() => {
  reponses = {}
  vi.stubGlobal('fetch', (url: string) => {
    const corps = url.includes('/instantane') ? reponses.instantane : reponses.fiche
    return corps ? Promise.resolve(Response.json(corps)) : new Promise(() => {})
  })
  appliquerInstantane(instantane({ produits: [produit('alpha')] }, { empreinte: 'un' }))
})
afterEach(cleanup)

const ouvrir = (chemin: string) =>
  render(
    <MemoryRouter initialEntries={[chemin]}>
      <FournisseurLangue>
        <FournisseurPanier>
          <FournisseurDemande>
            <Donnees
              rendu={() => (
                <Routes>
                  <Route path="/boutique/:objet" element={<ObjetPage />} />
                </Routes>
              )}
            />
          </FournisseurDemande>
        </FournisseurPanier>
      </FournisseurLangue>
    </MemoryRouter>,
  )
const titre = () => screen.getByRole('heading', { level: 1 }).textContent

it('affiche la pièce connue sans attendre l’API', () => {
  ouvrir('/boutique/alpha')
  expect(titre()).toContain('Pièce alpha')
  expect(document.body.textContent).toMatch(/1\s000/)
})

it('relit le prix auprès de l’API à l’ouverture de la fiche', async () => {
  reponses.fiche = produit('alpha', { prixAffiche: 2500 })
  ouvrir('/boutique/alpha')
  await vi.waitFor(() => expect(document.body.textContent).toMatch(/2\s500/))
})

it('cherche une pièce publiée depuis l’ouverture de l’onglet', async () => {
  ouvrir('/boutique/beta')
  expect(screen.getByText('Chargement…')).toBeTruthy()
  expect(document.title).not.toContain('Pièce')
  cleanup()
  reponses.instantane = instantane({ produits: [produit('beta')] }, { empreinte: 'deux' })
  await act(() => rafraichir('en'))
  ouvrir('/boutique/beta')
  await vi.waitFor(() => expect(titre()).toContain('Pièce beta'))
})

it('annonce « introuvable » une fois la vérification faite', async () => {
  reponses.instantane = instantane({}, { empreinte: 'un' })
  ouvrir('/boutique/gamma')
  await vi.waitFor(() => expect(titre()).toContain('introuvable'))
})
