// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { image, instantane } from '@/serveur/instantane-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')
const { appliquerInstantane } = await import('@/acces/source')
const { rendreRoute } = await import('@/entry-server')

const MEDIAS = 'https://res.cloudinary.com/amtflrwz/image/upload/prince-edja/medias/'
const PLAGE = `${MEDIAS}11fbc4e4-ce8c-442a-a96b-d59acdf39985`
const CASCADE = `${MEDIAS}cc1a3d39-c8f3-4197-a6c2-1a0365d4aba5`

const ville = (nom: string, ordre: number, url: string) => ({
  id: nom,
  ordre,
  image: { ...image(nom), url },
  traduction: { nom, intention: `Phrase de ${nom}.` },
})
const projet = (url: string) => ({
  id: 'taste',
  slug: 'taste-and-travel',
  titre: 'Taste & Travel',
  ordre: 1,
  image: { ...image('affiche'), url },
  bandeau: null,
  traduction: { slug: 'taste-and-travel', titre: 'Taste & Travel' },
})
async function page(donnees: Record<string, unknown>) {
  appliquerInstantane(instantane(donnees))
  const rendu = await rendreRoute('/taste-and-travel', 'https://site.test')
  return (rendu?.html ?? '').replaceAll('<!-- -->', '')
}

/** Demande du client (27/12/2026) : « Le film », sans image trompeuse, toujours piloté par l'admin. */
describe('Taste & Travel', () => {
  it('une ville par acte, dans l’ordre de l’admin, sans photo d’un autre lieu', async () => {
    const html = await page({
      projets: [projet(PLAGE)],
      villes: [
        ville('Conakry', 3, CASCADE),
        ville('Dakar', 2, PLAGE),
        ville('Abidjan', 1, `${MEDIAS}cacao`),
      ],
    })
    const actes = [...html.matchAll(/<h2[^>]*>(Abidjan|Dakar|Conakry)<\/h2>/g)].map((m) => m[1])
    expect(actes).toEqual(['Abidjan', 'Dakar', 'Conakry'])
    expect(html).toContain('Phrase de Dakar.')
    expect(html.match(/Photo à venir/g)).toHaveLength(2)
    expect(html).toContain('medias/cacao')
    expect(html).not.toContain('11fbc4e4')
    expect(html).not.toContain('cc1a3d39')
    expect(html).toContain('alt="Prince Edja"')
  })

  it('une vraie affiche et une vraie photo envoyées dans l’admin s’affichent d’elles-mêmes', async () => {
    const html = await page({
      projets: [projet(`${MEDIAS}vraie-affiche`)],
      villes: [ville('Dakar', 1, `${MEDIAS}vraie-photo`)],
    })
    expect(html).toContain('vraie-affiche')
    expect(html).toContain('vraie-photo')
    expect(html).not.toContain('Photo à venir')
    expect(html).not.toContain('projection__portrait')
  })
})
