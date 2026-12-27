import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { commandeExemple } from '@/api/mocks/handlers/commandes'
import { magasin } from '@/api/mocks/magasin'
import { App } from '@/app/App'
import { violationsGraves } from '@/test/axe'
import { connecter, utiliserFauxServeur } from '@/test/faux-serveur'

/** Commandes et zones de livraison (contrat 1.28.0 § 47). */
utiliserFauxServeur()
afterEach(() => window.history.pushState({}, '', '/'))
beforeEach(async () => {
  await connecter('admin')
})

function ouvrir(chemin: string) {
  window.history.pushState({}, '', chemin)
  return render(<App />)
}

describe('commandes', () => {
  beforeEach(() => {
    magasin.commandes = [
      commandeExemple(),
      commandeExemple({ numero: 'PE-EXEMPLE-2', nom: 'Autre Client', statut: 'en_attente' }),
    ]
  })

  it('prépare, expédie avec un suivi, puis livre', async () => {
    const { container } = ouvrir('/commandes')
    expect(await screen.findByText('En attente de paiement', { selector: 'span' })).toBeTruthy()
    expect(await violationsGraves(container)).toEqual([])
    fireEvent.click(screen.getByRole('button', { name: /PE-EXEMPLE-1/ }))
    const fiche = await screen.findByRole('dialog', { name: 'PE-EXEMPLE-1' })
    expect(await within(fiche).findByText('+225 07 00 00 00 00')).toBeTruthy()
    expect(within(fiche).getByText(/rue des Jardins/)).toBeTruthy()
    fireEvent.change(within(fiche).getByLabelText(/Numéro ou lien de suivi/), {
      target: { value: 'COLIS-42' },
    })
    fireEvent.click(within(fiche).getByRole('button', { name: 'Marquer comme expédiée' }))
    expect(await within(fiche).findByText('COLIS-42')).toBeTruthy()
    fireEvent.click(await within(fiche).findByRole('button', { name: 'Marquer comme livrée' }))
    await waitFor(() => expect(magasin.commandes[0]?.expedition).toBe('livree'))
  })

  it('cherche et filtre', async () => {
    ouvrir('/commandes')
    fireEvent.change(await screen.findByRole('searchbox'), { target: { value: 'autre' } })
    await waitFor(() => expect(screen.queryByRole('button', { name: /EXEMPLE-1/ })).toBeNull())
    expect(screen.getByRole('button', { name: /EXEMPLE-2/ })).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Livraison'), { target: { value: 'livree' } })
    expect(await screen.findByText(/Aucune commande ne correspond/)).toBeTruthy()
  })

  it('rembourse après confirmation', async () => {
    ouvrir('/commandes')
    fireEvent.click(await screen.findByRole('button', { name: /EXEMPLE-1/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Rembourser' }))
    const boite = await screen.findByRole('dialog', { name: /Rembourser cette commande/ })
    expect(magasin.commandes[0]?.statut).toBe('payee')
    fireEvent.click(within(boite).getByRole('button', { name: 'Rembourser' }))
    await waitFor(() => expect(magasin.commandes[0]?.statut).toBe('rembourse'))
  })
})

describe('zones de livraison', () => {
  it('refuse une zone sans tarif, enregistre une zone complète', async () => {
    ouvrir('/parametres')
    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une zone' }))
    const zone = screen.getByRole('group', { name: 'Zone 1' })
    fireEvent.change(within(zone).getByLabelText(/^Nom(?! en)/), { target: { value: 'Bouaké' } })
    const formulaire = screen.getByRole('form', { name: 'Livraison' })
    fireEvent.click(within(formulaire).getByRole('button', { name: 'Enregistrer' }))
    expect(await within(formulaire).findByText(/tarif entier/)).toBeTruthy()
    fireEvent.change(within(zone).getByLabelText(/Tarif/), { target: { value: '2500' } })
    fireEvent.click(within(formulaire).getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() =>
      expect(magasin.parametres.zonesLivraison).toMatchObject([
        { nom: { fr: 'Bouaké' }, frais: 2500, retrait: false },
      ]),
    )
  })
})
