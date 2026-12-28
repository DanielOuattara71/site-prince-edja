import { describe, expect, it } from 'vitest'
import type { Bijou } from '@/types'
import {
  lignesDemande,
  precisionsDemande,
  prixDemande,
  varianteIdsDe,
  type PieceDemandee,
} from './demande'

const variante = (id: string, disponible = true) => ({
  id,
  libelle: null,
  matiere: 'Laiton',
  taille: id.toUpperCase(),
  prix: null,
  ancienPrix: null,
  disponible,
})
const piece = (
  slug: string,
  variantes: ReturnType<typeof variante>[],
  choix?: PieceDemandee['choix'],
) =>
  ({
    slug,
    nom: `Pièce ${slug}`,
    numero: slug,
    commerce: { varianteIds: variantes.map((v) => v.id), variantes },
    ...(choix ? { choix } : {}),
  }) as unknown as Bijou & PieceDemandee

describe('demande de pièces : la maison reçoit ce que le visiteur a choisi', () => {
  const tailles = [variante('s'), variante('m'), variante('l', false)]

  it('taille choisie sur la fiche : elle seule part, avec la quantité', () => {
    const choisie = piece('a', tailles, { varianteId: 'm', libelle: 'Laiton · M', quantite: 2 })
    expect(varianteIdsDe([choisie])).toEqual(['m'])
    expect(precisionsDemande([choisie])).toBe('- Pièce a (réf. a), Laiton · M, quantité 2')
  })

  it('ajout depuis la carte : versions disponibles seulement, et « à préciser »', () => {
    // Une version épuisée ferait refuser toute la demande par l'API.
    expect(varianteIdsDe([piece('a', tailles)])).toEqual(['s', 'm'])
    expect(precisionsDemande([piece('a', tailles)])).toBe(
      '- Pièce a (réf. a), version à préciser, quantité 1',
    )
  })

  it('pièce à version unique, quantité 1 : rien à ajouter au message', () => {
    expect(precisionsDemande([piece('b', [variante('u')])])).toBe('')
    expect(lignesDemande([piece('b', [variante('u')])])).toBe('- Pièce b (réf. b), quantité 1')
  })

  it('prix : celui de la version choisie, et rien tant qu’il n’est pas confirmé', () => {
    const p = piece('a', [
      { ...variante('s'), prix: 15000 as never },
      { ...variante('m'), prix: 18000 as never },
    ])
    Object.assign(p.commerce!, { prix: 15000, prixConfirme: true })
    expect(prixDemande(p)).toBe(15000)
    p.choix = { varianteId: 'm', quantite: 1 }
    expect(prixDemande(p)).toBe(18000)
    p.commerce!.prixConfirme = false
    expect(prixDemande(p)).toBeNull()
  })
})
