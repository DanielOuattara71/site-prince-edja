import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { FournisseurPanier } from '@/lib/panier'
import CommandePage from '@/pages/CommandePage'

/** Commander avec livraison (contrat 1.28.0 § 47) : ce que le client voit et ce qui part. */
vi.mock('@/acces/site', async (origine) => ({
  ...(await origine<object>()),
  ACHAT_ACTIF: true,
  ZONES_LIVRAISON: [
    { id: 'abj', nom: { fr: 'Abidjan' }, frais: 1500, delai: { fr: '2 jours' }, retrait: false },
    { id: 'ici', nom: { fr: 'Retrait à la maison' }, frais: 0, retrait: true },
  ],
}))
vi.mock('@/lib/formulaire', async (origine) => ({
  ...(await origine<object>()),
  adresseApi: () => 'https://api.test',
}))

const remplir = (nom: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(nom), { target: { value } })

function afficher(prixIndicatif: number | null) {
  window.localStorage.setItem(
    'pe_panier_achat',
    JSON.stringify([
      { slug: 'x', varianteId: 'v-1', nom: 'Bague', option: 'Laiton · M', quantite: 2, prixIndicatif, image: '' },
    ]),
  )
  render(
    <MemoryRouter initialEntries={['/commande']}>
      <FournisseurLangue>
        <FournisseurPanier>
          <Routes>
            <Route path="/commande" element={<CommandePage />} />
            <Route path="/commande/:numero" element={<p>suivi</p>} />
          </Routes>
        </FournisseurPanier>
      </FournisseurLangue>
    </MemoryRouter>,
  )
}

const fetchMock = vi.fn()
beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})
afterEach(() => {
  cleanup()
  fetchMock.mockReset()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('page de commande', () => {
  it('ajoute les frais, envoie les coordonnées et ouvre le suivi', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ numero: 'PE-1', jeton: 'j', fournisseur: 'simulation' }, { status: 201 }),
    )
    afficher(10000)
    expect(screen.getByText('Laiton · M')).toBeTruthy()
    remplir(/Votre nom/, 'Awa Essai')
    remplir(/Votre e-mail/, 'awa@exemple.test')
    remplir(/Votre téléphone/, '+225 07 00 00 00 00')
    fireEvent.click(screen.getByRole('radio', { name: /Abidjan/ }))
    remplir(/Adresse/, 'Rue des Jardins')
    remplir(/Ville/, 'Abidjan')
    expect(screen.getByText('Total').nextSibling?.textContent).toMatch(/21.500/)
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.submit(screen.getByRole('button', { name: /Continuer/ }).closest('form')!)
    await screen.findByText('suivi')
    const [url, requete] = fetchMock.mock.calls.at(-1) as [string, RequestInit]
    expect(url).toBe('https://api.test/public/api/v1/commandes')
    expect(JSON.parse(String(requete.body))).toMatchObject({
      lignes: [{ varianteId: 'v-1', quantite: 2 }],
      client: { nom: 'Awa Essai', email: 'awa@exemple.test', telephone: '+225 07 00 00 00 00' },
      livraison: { zoneId: 'abj', adresse: 'Rue des Jardins', ville: 'Abidjan', note: '' },
      cgvAcceptees: true,
    })
  })

  it('un retrait ne demande pas d’adresse', () => {
    afficher(10000)
    fireEvent.click(screen.getByRole('radio', { name: /Retrait/ }))
    expect(screen.queryByLabelText(/Adresse/)).toBeNull()
  })

  it('une pièce qui ne se vend plus bloque l’envoi et le dit', async () => {
    afficher(null)
    expect(screen.getByRole('alert').textContent).toMatch(/Retirez/)
    const bouton = screen.getByRole('button', { name: /Continuer/ })
    await waitFor(() => expect((bouton as HTMLButtonElement).disabled).toBe(true))
  })
})
