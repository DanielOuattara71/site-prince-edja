import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PIECES } from '@/acces/boutique'
import { FournisseurDemande } from '@/lib/demande'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { BijouCard } from '@/components/cards/BijouCard'

vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)
afterEach(cleanup)

const piece = PIECES[0]!
const rendre = (image: string) =>
  render(
    <FournisseurLangue>
      <FournisseurDemande>
        <MemoryRouter>
          <BijouCard bijou={{ ...piece, image }} />
        </MemoryRouter>
      </FournisseurDemande>
    </FournisseurLangue>,
  )

it('sans vraie photo : « Photo à venir », et aucune image', () => {
  rendre(`/images/boutique/${piece.slug}.jpg`)
  expect(screen.getByText('Photo à venir')).toBeTruthy()
  expect(screen.queryByRole('img')).toBeNull()
})

it('avec une vraie photo : l’image, son texte, et le rond « Voir la pièce »', () => {
  rendre('https://res.cloudinary.com/x/image/upload/prince-edja/vraie-photo')
  expect(screen.getByRole('img').getAttribute('alt')).toContain(piece.nom)
  expect(screen.queryByText('Photo à venir')).toBeNull()
  expect(document.querySelector('[data-rond]')?.getAttribute('data-rond')).toBe('Voir la pièce')
  expect(screen.getByRole('button', { name: 'Ajouter à ma demande' })).toBeTruthy()
})
