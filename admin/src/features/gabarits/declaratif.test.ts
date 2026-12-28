import { describe, expect, it } from 'vitest'
import { ecritureGalerie, galerieSchema, type Galerie } from '@/api/schemas/editorial'
import { SPEC_GALERIE, SPEC_PRESSE } from '@/features/editorial/specs'
import { valeursDepuis, versModification } from './declaratif'

/** Une photo de la galerie telle qu'importée : sans étiquette, au format large de l'accueil. */
const PHOTO = {
  id: '3367bd69-a2c2-472a-967a-ac585069266a',
  statut: 'publie' as const,
  publieLe: '2026-11-30T15:10:49.326Z',
  creeLe: '2026-11-30T15:10:49.326Z',
  modifieLe: '2026-11-30T15:10:49.326Z',
  auteurId: 'bb0a2f34-b742-4a11-8c96-156c22409582',
  version: 1,
  champsAFournir: [],
  languesPresentes: ['fr' as const],
  dernierMotifRefus: null,
  emplacement: 'accueil',
  mediaId: 'a48fe1ee-277d-4eaa-a739-42a8b558ba01',
  cible: null,
  lienExterne: null,
  parallaxe: null,
  ordre: 0,
  tagIds: [],
  traductions: { fr: { etiquette: null, titre: 'Le geste', legende: null } },
}

describe('photo de la galerie (contrat § 9.9)', () => {
  it.each(['4/5', '16/10', '21/9'])('sans étiquette, au format %s : elle s’enregistre', (ratio) => {
    const lue = galerieSchema.safeParse({ ...PHOTO, ratio })
    expect(lue.error?.issues).toBeUndefined()
    const photo = lue.data as Galerie
    const corps = versModification(SPEC_GALERIE, valeursDepuis(SPEC_GALERIE, photo), photo)
    expect(corps['traductions']).toEqual({
      fr: { etiquette: null, titre: 'Le geste', legende: null },
    })
    expect(ecritureGalerie.modification.safeParse(corps).error?.issues).toBeUndefined()
  })
})

describe('date d’une parution importée (contrat § 9.8)', () => {
  it.each([
    ['02 août 2025', '2025-08-02'],
    ['1er février 2024', '2024-02-01'],
    ['juin 2023', '2023-06'],
    ['2024', '2024'],
    ['2025-08-02', '2025-08-02'],
    ['bientôt', 'bientôt'],
  ])('« %s » s’ouvre en « %s »', (datePublication, attendue) => {
    const parution = { ...PHOTO, source: 'Exemple', datePublication }
    expect(valeursDepuis(SPEC_PRESSE, parution)['datePublication']).toBe(attendue)
  })
})
