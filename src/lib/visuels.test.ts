import { describe, expect, it } from 'vitest'
import { srcsetContenu } from './visuels'

/** Un `-640.jpg` n'existe que pour les actifs statiques, jamais pour un média de l'API. */
describe('srcsetContenu', () => {
  it('construit la déclinaison des visuels du dépôt', () => {
    expect(srcsetContenu('/site-prince-edja/images/journal/griot-moderne.jpg')).toBe(
      '/site-prince-edja/images/journal/griot-moderne-640.jpg 640w, /site-prince-edja/images/journal/griot-moderne.jpg 1600w',
    )
  })

  it('ne fabrique pas de fichier « -640.jpg » sur une image servie par l’API', () => {
    expect(
      srcsetContenu(
        'http://localhost:3000/medias-dev/medias/b1416403-4ffe-4dda-9601-aad576dc3021.jpg',
      ),
    ).toBeUndefined()
    expect(
      srcsetContenu('https://res.cloudinary.com/demo/image/upload/prince-edja/medias/x.jpg'),
    ).not.toContain('-640.jpg')
  })

  it('laisse les autres formats sans srcset', () => {
    expect(srcsetContenu('/images/logo.png')).toBeUndefined()
  })
})

it('chaque photo de repli a sa version 640 px : sinon le téléphone demande un fichier absent', () => {
  const pages = import.meta.glob(['/src/pages/*.tsx', '/src/components/**/*.tsx'], {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>
  const petites = Object.keys(import.meta.glob('/public/images/**/*-640.jpg'))
  const replis = Object.values(pages).flatMap((code) =>
    [...code.matchAll(/photoOuRepli\([^`]*`(images\/[^`]+)\.jpg`/g)].map((m) => m[1]),
  )
  expect(replis.length).toBeGreaterThan(2)
  expect(replis.filter((r) => !petites.includes(`/public/${r}-640.jpg`))).toEqual([])
})
