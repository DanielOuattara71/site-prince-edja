// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { image } from '@/serveur/instantane-essai'
import { principal, rendrePage } from '@/serveur/rendu-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')

const article = (nom: string, ordre: number, aLaUne = false) => ({
  id: nom,
  ordre,
  aLaUne,
  source: `Média ${nom}`,
  datePublication: '2025',
  lien: `https://media.test/${nom}`,
  traduction: { titre: `Titre ${nom}`, resume: `Résumé ${nom}` },
})
const distinction = (id: string, url: string) => ({
  id,
  ordre: 1,
  annee: '2025',
  organisme: 'Organisme exemple',
  lien: null,
  image: { ...image(id), url },
  traduction: { titre: `Distinction ${id}`, description: `Description ${id}` },
})
const MEDIAS = 'https://res.cloudinary.com/amtflrwz/image/upload/prince-edja/medias/'
const page = async (donnees: Record<string, unknown>) =>
  principal(await rendrePage('/presse', donnees))
const liens = (html: string) =>
  [...html.matchAll(/href="https:\/\/media\.test\/([^"]+)"/g)].map((m) => m[1])

describe('Presse', () => {
  it('met en avant l’article coché dans l’admin, une seule fois', async () => {
    const html = await page({ presse: [article('b', 2, true), article('c', 3), article('a', 1)] })
    expect(liens(html)).toEqual(['b', 'a', 'c'])
    expect(html).toContain('À la une')
  })

  it('sans choix dans l’admin, le premier de la liste est en avant', async () => {
    expect(liens(await page({ presse: [article('b', 2), article('a', 1)] }))).toEqual(['a', 'b'])
  })

  it('distinction : visuel d’attente remplacé par une carte lisible, vraie photo affichée', async () => {
    const html = await page({
      distinctions: [
        distinction('attente', `${MEDIAS}b165ec54-ae60-4d02-a9e7-e7587f691802`),
        distinction('photo', `${MEDIAS}vraie-photo`),
      ],
    })
    expect(html).not.toContain('b165ec54')
    expect(html).toContain('Description attente')
    expect(html).toContain('vraie-photo')
    expect(html.match(/Cliquer pour agrandir/g)).toHaveLength(1)
  })
})
