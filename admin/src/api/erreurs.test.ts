import { describe, expect, it } from 'vitest'
import { ErreurApi, manquantsDe } from './erreurs'

describe('informations manquantes pour publier (RG-03)', () => {
  it('une langue absente se dit en clair, les autres messages restent ceux du serveur', () => {
    const erreur = new ErreurApi({
      status: 422,
      code: 'RG-03',
      message: 'Des informations manquent.',
      details: {
        manquants: [
          { champ: 'traductions.en', langue: 'en', message: 'Traduction en absente.' },
          { champ: 'imageId', message: 'Image principale manquante.' },
        ],
      },
    })
    expect(manquantsDe(erreur).map((m) => m.message)).toEqual([
      'La version anglaise est vide : ouvrez « Anglais » et remplissez-la.',
      'Image principale manquante.',
    ])
  })
})
