// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { image } from '@/serveur/instantane-essai'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

/** Un champ rempli dans l'admin doit se voir sur le site (contrôle du 28/12/2026). */
const lieu = {
  id: 'd1',
  slug: 'man',
  titre: 'Man',
  latitude: 7.41,
  longitude: -7.55,
  episodeId: null,
  image: image('man'),
  traduction: { slug: 'man', nom: 'Man', texte: 'Les dents de la montagne.' },
}

it('une destination sans film a sa page, avec son texte', async () => {
  const html = principal(await rendrePage('/destinations/man', { destinations: [lieu] }))
  expect(html).not.toContain('introuvable')
  expect(html).toContain('Les dents de la montagne.')
  expect(html).not.toContain('Voir le film')
})

it('la photo d’une entrée d’archive s’affiche', async () => {
  const archive = [
    {
      id: 'a1',
      slug: 'masque',
      titre: 'Le masque',
      categorie: 'Objet',
      fiabilite: 'documentee',
      epoque: null,
      image: { ...image('masque'), alt: 'Masque sculpté' },
      sources: [{ libelle: 'Archives', url: null, type: 'ecrite' }],
      traduction: { slug: 'masque', titre: 'Le masque', texte: 'Un texte.' },
    },
  ]
  const html = principal(await rendrePage('/archive-afrique', { archive }))
  expect(html).toContain('Un texte.')
  expect(html).toMatch(/<img [^>]*masque/)
})
