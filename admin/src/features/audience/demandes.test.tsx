import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from '@/app/App'
import { magasin } from '@/api/mocks/magasin'
import { violationsGraves } from '@/test/axe'
import { connecter, utiliserFauxServeur } from '@/test/faux-serveur'

/**
 * Une demande de pièce se lit en entier : sans ce panneau, le message du client (taille, quantité,
 * occasion) était reçu mais visible nulle part, et rien ne permettait de conclure ou d'annuler.
 */
utiliserFauxServeur()
afterEach(() => window.history.pushState({}, '', '/'))

async function ouvrirDemande() {
  magasin.demandes[0]!.message = 'Taille M, deux exemplaires'
  await connecter('admin')
  window.history.pushState({}, '', '/demandes')
  const rendu = render(<App />)
  fireEvent.click((await screen.findAllByRole('button', { name: /Lire la demande de/ }))[0]!)
  return { ...rendu, fiche: await screen.findByRole('dialog') }
}
const cliquer = (zone: HTMLElement, name: string) =>
  fireEvent.click(within(zone).getByRole('button', { name }))

describe('demandes — fiche', () => {
  it('montre le message, les pièces et l’adresse du client ; axe', async () => {
    const { container, fiche } = await ouvrirDemande()
    expect(within(fiche).getByText('Taille M, deux exemplaires')).toBeTruthy()
    expect(within(fiche).getByText(/Exemple 01/)).toBeTruthy()
    const lien = within(fiche).getByRole('link', { name: 'visiteur@exemple.test' })
    expect(lien.getAttribute('href')).toBe('mailto:visiteur@exemple.test')
    expect(await violationsGraves(container)).toEqual([])
  })

  it('prise en charge, note interne, puis conclue après confirmation', async () => {
    const { fiche } = await ouvrirDemande()
    cliquer(fiche, 'Prendre en charge')
    await waitFor(() => expect(magasin.demandes[0]!.statut).toBe('en_cours'))

    fireEvent.change(within(fiche).getByLabelText(/Note interne/), {
      target: { value: 'Rappeler' },
    })
    cliquer(fiche, 'Enregistrer la note')
    await waitFor(() => expect(magasin.demandes[0]!.noteInterne).toBe('Rappeler'))

    cliquer(fiche, 'Conclure')
    expect(magasin.demandes[0]!.statut).toBe('en_cours')
    cliquer(screen.getAllByRole('dialog').at(-1)!, 'Conclure')
    await waitFor(() => expect(magasin.demandes[0]!.statut).toBe('conclue'))
    await waitFor(() =>
      expect(within(fiche).queryByRole('button', { name: 'Annuler la demande' })).toBeNull(),
    )
  })
})
