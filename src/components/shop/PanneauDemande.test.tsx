import { expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { FournisseurDemande } from '@/lib/demande'
import { PanneauDemande } from './PanneauDemande'

it('la sélection montre la version choisie, sa quantité et son propre prix', () => {
  const variantes = [
    { id: 's', prix: 15000, disponible: true },
    { id: 'm', prix: 18000, disponible: true },
  ]
  const commerce = { prix: 15000, prixConfirme: true, varianteIds: ['s', 'm'], variantes }
  const choix = { varianteId: 'm', libelle: 'Laiton · M', quantite: 2 }
  localStorage.setItem(
    'pe_demande_pieces',
    JSON.stringify([{ slug: 'a', nom: 'Collier', numero: '1', image: '/a.jpg', commerce, choix }]),
  )
  render(
    <MemoryRouter>
      <FournisseurLangue>
        <FournisseurDemande>
          <PanneauDemande ouvert onFermer={() => {}} />
        </FournisseurDemande>
      </FournisseurLangue>
    </MemoryRouter>,
  )
  const texte = screen.getByRole('dialog').textContent
  expect(texte).toMatch(/18\s000 FCFA/)
  expect(texte).not.toMatch(/15\s000/)
  expect(texte).toContain('Laiton · M · Quantité : 2')
})
