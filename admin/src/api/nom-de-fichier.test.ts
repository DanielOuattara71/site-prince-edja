import { describe, expect, it } from 'vitest'
import { avecNomDuPdf } from '@/api/endpoints/contenus'

describe('nom d’un PDF déposé', () => {
  it('prend le nom du fichier : un guide se reconnaît dans la liste et au choix', () => {
    const pdf = { name: 'Guide_Sassandra-2027.pdf', type: 'application/pdf' }
    expect(avecNomDuPdf(pdf, { emplacement: 'Guides' })).toEqual({
      texteAltFr: 'Guide Sassandra-2027',
      texteAltEn: 'Guide Sassandra-2027',
      emplacement: 'Guides',
    })
  })

  it('laisse une image sans texte alternatif : il se décrit, il ne se devine pas', () => {
    expect(avecNomDuPdf({ name: 'IMG_01.jpg', type: 'image/jpeg' }, {})).toEqual({})
  })
})
