import { expect, it } from 'vitest'
import { srcsetCloudinary } from '@/lib/images'
import { srcsetContenu } from '@/lib/visuels'

/** P15 (audit du 27/12/2026) : un téléphone recevait les photos Cloudinary en taille d'origine. */
const BASE = 'https://res.cloudinary.com/demo/image/upload'

it('propose trois largeurs allégées pour une image Cloudinary', () => {
  const attendu = [480, 960, 1600]
    .map((l) => `${BASE}/f_auto,q_auto,c_limit,w_${l}/prince-edja/medias/a1 ${l}w`)
    .join(', ')
  expect(srcsetCloudinary(`${BASE}/prince-edja/medias/a1`)).toBe(attendu)
  expect(srcsetContenu(`${BASE}/prince-edja/medias/a1`)).toBe(attendu)
})

it('garde la version de l’adresse et ne transforme pas deux fois', () => {
  expect(srcsetCloudinary(`${BASE}/v12/a.jpg`)).toContain('w_480/v12/a.jpg 480w')
  expect(srcsetCloudinary(`${BASE}/w_300,c_fill/a.jpg`)).toBeUndefined()
})

it('ne touche ni aux images locales ni aux autres hébergeurs', () => {
  expect(srcsetCloudinary('/site-prince-edja/images/a.jpg')).toBeUndefined()
  expect(srcsetCloudinary('https://images.exemple.test/image/upload/a.jpg')).toBeUndefined()
  expect(srcsetCloudinary('')).toBeUndefined()
})
