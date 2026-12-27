import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { FournisseurDonneesApi } from '@/api/FournisseurDonneesApi'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { FournisseurDemande } from '@/lib/demande'
import { FournisseurPanier } from '@/lib/panier'
import { BIJOUX } from '@/acces/boutique'
import ObjetPage from '@/pages/ObjetPage'
import ShopPage from '@/pages/ShopPage'

/**
 * P1 (audit du 27/12/2026) : l'API met jusqu'à 36 s à se réveiller. Une pièce déjà connue du
 * build s'affiche tout de suite ; l'attente n'a sa place que pour une pièce inconnue du build.
 */
vi.mock('@/api/donnees-runtime', () => ({
  donneesApiDisponibles: () => true,
  chargerDonnees: () => new Promise(() => {}),
  invaliderDonnees: () => {},
}))
vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  },
)
afterEach(cleanup)

function ouvrir(chemin: string) {
  return render(
    <MemoryRouter initialEntries={[chemin]}>
      <FournisseurLangue>
        <FournisseurDonneesApi>
          <FournisseurPanier>
            <FournisseurDemande>
              <Routes>
                <Route path="/boutique" element={<ShopPage />} />
                <Route path="/boutique/:objet" element={<ObjetPage />} />
              </Routes>
            </FournisseurDemande>
          </FournisseurPanier>
        </FournisseurDonneesApi>
      </FournisseurLangue>
    </MemoryRouter>,
  )
}

describe('boutique pendant que l’API se réveille', () => {
  it('affiche tout de suite une pièce connue du build', () => {
    const piece = BIJOUX[0]
    ouvrir(`/boutique/${piece.slug}`)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(piece.nom)
    expect(screen.queryByText('Chargement de la pièce…')).toBeNull()
  })

  it('patiente pour une pièce inconnue du build, sans annoncer « introuvable »', () => {
    ouvrir('/boutique/creee-apres-le-build')
    expect(screen.getByText('Chargement de la pièce…')).toBeTruthy()
    expect(document.title).not.toContain('introuvable')
  })

  it('affiche le catalogue du build sans squelette', () => {
    ouvrir('/boutique')
    expect(screen.queryByText('Chargement des produits…')).toBeNull()
  })
})
