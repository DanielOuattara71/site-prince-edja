import { describe, expect, it } from 'vitest'
import { versGalerie, versProduit } from '@/acces/adaptateurs'
import { estPhotoProvisoire } from '@/acces/photos-provisoires'

/** Demande du client (27/12/2026) : aucune photo Unsplash présentée comme un vrai produit. */
const CLOUDINARY = 'https://res.cloudinary.com/amtflrwz/image/upload/prince-edja'
const image = (url: string) => ({ url, alt: '', largeur: 900, hauteur: 1125, declinaisons: [] })
const produit = (url: string) =>
  versProduit({
    type: 'bijou',
    slug: 'kowe',
    nom: 'Kôwê',
    reference: '10',
    image: image(url),
    prixAffiche: null,
    prixConfirme: false,
    ancienPrix: null,
    disponible: true,
  } as unknown as Parameters<typeof versProduit>[0])

describe('photos provisoires', () => {
  it('remplace la photo de banque d’images par le visuel « à venir » de la pièce', () => {
    const piece = produit(`${CLOUDINARY}/medias/dbb909bf-b611-408f-975e-1e9dce74c865`)
    expect(piece.image).toMatch(/images\/boutique\/kowe\.jpg$/)
    expect(estPhotoProvisoire(piece.image)).toBe(true)
  })

  it('affiche telle quelle une vraie photo envoyée depuis l’admin', () => {
    const vraie = `${CLOUDINARY}/medias/11111111-1111-4111-8111-111111111111`
    expect(produit(vraie).image).toBe(vraie)
    expect(estPhotoProvisoire(vraie)).toBe(false)
  })

  it('ne montre pas la photo de banque d’images dans la galerie d’accueil', () => {
    const tuile = versGalerie({
      id: 'g1',
      ratio: '4/3',
      image: { ...image(`${CLOUDINARY}/galerie/images_boutique_agadez`), alt: 'Bijou Agadez' },
    } as unknown as Parameters<typeof versGalerie>[0])
    expect(tuile.src).toMatch(/images\/boutique\/portes\/oba\.jpg$/)
    expect(tuile.alt).not.toContain('Agadez')
  })
})
