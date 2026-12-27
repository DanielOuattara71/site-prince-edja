import { expect, it } from 'vitest'
import { cadrageDe, enregistrerMedias, srcSetDe, videoDe } from '@/lib/images'
import { srcsetContenu } from '@/lib/visuels'

/** P15 (audit du 27/12/2026) : un téléphone recevait les photos Cloudinary en taille d'origine. */
const BASE = 'https://res.cloudinary.com/demo/image/upload'

it('propose trois largeurs allégées pour une image Cloudinary', () => {
  const attendu = [480, 960, 1600]
    .map((l) => `${BASE}/f_auto,q_auto,c_limit,w_${l}/prince-edja/medias/a1 ${l}w`)
    .join(', ')
  expect(srcSetDe(`${BASE}/prince-edja/medias/a1`)).toBe(attendu)
  expect(srcsetContenu(`${BASE}/prince-edja/medias/a1`)).toBe(attendu)
})

it('garde la version de l’adresse et ne transforme pas deux fois', () => {
  expect(srcSetDe(`${BASE}/v12/a.jpg`)).toContain('w_480/v12/a.jpg 480w')
  expect(srcSetDe(`${BASE}/w_300,c_fill/a.jpg`)).toBeUndefined()
})

it('ne touche ni aux images locales ni aux autres hébergeurs', () => {
  expect(srcSetDe('/site-prince-edja/images/a.jpg')).toBeUndefined()
  expect(srcSetDe('https://images.exemple.test/image/upload/a.jpg')).toBeUndefined()
  expect(srcSetDe('')).toBeUndefined()
})

it('retrouve le cadrage et la vidéo d’un média, où qu’il soit dans les données', () => {
  const video = 'https://res.cloudinary.com/demo/video/upload'
  const image = `${video}/so_0/prince-edja/accueil/v.jpg`
  enregistrerMedias({
    'photos-fixes': [
      {
        cle: 'accueil.heros',
        image: {
          url: image,
          video: `${video}/prince-edja/accueil/v`,
          cadrage: { x: 30, y: 80 },
          declinaisons: [],
        },
      },
    ],
  })
  expect(cadrageDe(image)).toEqual({ objectPosition: '30% 80%' })
  // Muette (`ac_none`), 20 secondes au plus, plus légère sur téléphone.
  expect(videoDe(image, 390)).toBe(
    `${video}/f_auto:video,q_auto,ac_none,du_20,c_limit,w_720/prince-edja/accueil/v`,
  )
  expect(videoDe(image, 1400)).toContain('w_1600/')
  expect(srcSetDe(image)).toContain(`${video}/so_0,q_auto,c_limit,w_480/prince-edja/accueil/v.jpg`)
  expect(videoDe('https://exemple.test/a.jpg', 390)).toBeNull()
})

it('utilise les tailles données par l’API hors de Cloudinary', () => {
  enregistrerMedias([
    { url: '/m/a.jpg', declinaisons: [{ largeur: 480, url: '/m/a-480.webp' }] },
  ])
  expect(srcSetDe('/m/a.jpg')).toBe('/m/a-480.webp 480w')
  expect(cadrageDe('/m/a.jpg')).toBeUndefined()
})

/** Portrait de l'accueil coupé et flou sur mobile (27/12/2026). */
it('cadre les portraits livrés sur le visage, sauf si l’admin a choisi un autre point', () => {
  const heros = 'https://res.cloudinary.com/amtflrwz/image/upload/prince-edja/fixes/accueil-heros'
  enregistrerMedias([{ url: heros, cadrage: { x: 50, y: 50 }, declinaisons: [] }])
  expect(cadrageDe(heros)).toEqual({ objectPosition: '31% 50%' })
  enregistrerMedias([{ url: heros, cadrage: { x: 70, y: 20 }, declinaisons: [] }])
  expect(cadrageDe(heros)).toEqual({ objectPosition: '70% 20%' })
  expect(cadrageDe('/images/autre.jpg')).toBeUndefined()
})
