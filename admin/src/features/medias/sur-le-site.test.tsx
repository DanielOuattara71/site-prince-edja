import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from '@/app/App'
import { emplacementsPhotos } from '@/api/endpoints/emplacements'
import type { ErreurApi } from '@/api/erreurs'
import { IDS_EXEMPLE } from '@/api/mocks/donnees'
import { magasin } from '@/api/mocks/magasin'
import { peut, type CompteDroits } from '@/auth/permissions'
import { connecter, utiliserFauxServeur } from '@/test/faux-serveur'

/** C6 : photos fixes (PROMPT-CORRECTION § 7.3, § 10), médiathèque (U9). */

utiliserFauxServeur()
afterEach(() => window.history.pushState({}, '', '/'))

const echec = (promesse: Promise<unknown>) =>
  promesse.then(
    () => null,
    (e: unknown) => e as ErreurApi,
  )

describe('galeries de l’accueil et de la boutique', () => {
  it('une photo s’ajoute depuis l’écran, avec sa galerie déjà choisie', async () => {
    await connecter('admin')
    window.history.pushState({}, '', '/galerie')
    render(<App />)
    const lien = await screen.findByRole('link', {
      name: 'Ajouter une photo — Galerie de la boutique',
    })
    fireEvent.click(lien)
    await waitFor(() =>
      expect((document.getElementById('emplacement') as HTMLSelectElement | null)?.value).toBe(
        'boutique',
      ),
    )
  })

  it('le statut se voit ; seule une photo hors ligne se supprime, après confirmation', async () => {
    const modele = magasin.galerie[0]!
    const base = { ...structuredClone(modele), emplacement: 'boutique' as const }
    const [hors, enLigne] = [
      '00000000-0000-4000-8000-000000000ea1',
      '00000000-0000-4000-8000-000000000ea2',
    ]
    magasin.galerie = [
      {
        ...base,
        id: hors,
        statut: 'brouillon',
        traductions: { fr: { etiquette: 'Photo retirée', titre: 'Photo retirée', legende: null } },
      },
      {
        ...base,
        id: enLigne,
        statut: 'publie',
        publieLe: '2026-01-01T00:00:00.000Z',
        traductions: {
          fr: { etiquette: 'Photo en ligne', titre: 'Photo en ligne', legende: null },
        },
      },
    ] as typeof magasin.galerie
    await connecter('admin')
    window.history.pushState({}, '', '/galerie')
    render(<App />)
    const bloc = await screen.findByRole('region', { name: 'Galerie de la boutique' })
    expect(await within(bloc).findByText('Brouillon')).toBeTruthy()
    expect(within(bloc).getByText('Publié')).toBeTruthy()
    expect(within(bloc).queryByRole('button', { name: 'Supprimer « Photo en ligne »' })).toBeNull()
    fireEvent.click(within(bloc).getByRole('button', { name: 'Supprimer « Photo retirée »' }))
    const dialogue = await screen.findByRole('dialog', { name: 'Supprimer cette photo ?' })
    fireEvent.click(within(dialogue).getByRole('button', { name: 'Supprimer' }))
    await waitFor(() => expect(magasin.galerie.map((g) => g.id)).toEqual([enLigne]))
  })
})

describe('photos fixes : règles et droits', () => {
  it('cinq emplacements de départ ; aucun format conseillé inventé', async () => {
    await connecter('editeur')
    const { items } = await emplacementsPhotos.lister()
    expect(items.map((e) => e.cle)).toEqual([
      'accueil.heros',
      'accueil.portrait',
      'apropos.portrait',
      'boutique.bandeau',
      'histoires.bandeau',
    ])
    expect(items.every((e) => e.formatConseille === null && e.mediaId === null)).toBe(true)
  })

  it('les clés retirées en 1.17.0 et renommée en 1.18.0 ne sont plus proposées', async () => {
    await connecter('editeur')
    const { items } = await emplacementsPhotos.lister()
    for (const cle of ['apropos.bandeau', 'contact.bandeau', 'partage.og', 'journal.bandeau']) {
      expect(items.map((e) => e.cle)).not.toContain(cle)
      expect(
        (await echec(emplacementsPhotos.changer(cle, '00000000-0000-4000-8000-000000000000')))
          ?.status,
      ).toBe(404)
    }
  })

  it('l’éditeur lit mais ne change pas une photo fixe (E4) ; l’admin la change', async () => {
    const image = magasin.medias.find(
      (m) => m.mime.startsWith('image/') && m.traductions.fr?.texteAlt.trim(),
    )
    if (!image) throw new Error('Jeu d’exemple absent.')
    await connecter('editeur')
    expect((await echec(emplacementsPhotos.changer('accueil.heros', image.id)))?.status).toBe(403)
    await connecter('admin')
    const change = await emplacementsPhotos.changer('accueil.heros', image.id)
    expect(change.media?.id).toBe(image.id)
    expect(magasin.publications.length).toBeGreaterThan(0)
  })

  it('RG-08 : une image sans texte alternatif est refusée', async () => {
    await connecter('admin')
    const refus = await echec(emplacementsPhotos.changer('accueil.heros', IDS_EXEMPLE.mediaSansAlt))
    expect(refus?.code).toBe('RG-08')
  })

  it('un vendeur n’a accès ni aux photos fixes ni aux galeries ; il garde ses médias', () => {
    const vendeur: CompteDroits = { id: 'v', role: 'vendeur', actif: true, createurId: 'c' }
    expect(peut(vendeur, 'lire', 'emplacements-photos')).toBe(false)
    expect(peut(vendeur, 'lire', 'galerie')).toBe(false)
    expect(peut(vendeur, 'lire', 'medias', { createurId: 'c' })).toBe(true)
    expect(peut(vendeur, 'lire', 'medias', { createurId: 'autre' })).toBe(false)
  })
})

describe('médiathèque (U9)', () => {
  it('le texte alternatif se saisit dans la grille, sans ouvrir la fiche', async () => {
    await connecter('admin')
    window.history.pushState({}, '', '/medias')
    render(<App />)
    const grille = await screen.findByRole('list', { name: 'Médiathèque' })
    const champ = within(grille).getAllByLabelText('Texte alternatif')[0] as HTMLInputElement
    const carte = champ.closest('li') as HTMLElement
    fireEvent.change(champ, { target: { value: 'Exemple : pirogue au port' } })
    fireEvent.click(within(carte).getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() =>
      expect(
        magasin.medias.some((m) => m.traductions.fr?.texteAlt === 'Exemple : pirogue au port'),
      ).toBe(true),
    )
  })
})
