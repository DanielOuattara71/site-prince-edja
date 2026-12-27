import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { enregistrerMedias } from '@/lib/images'
import { ImageSite } from './ImageSite'
import { VideoHeros } from './VideoHeros'

let reduit: boolean
beforeEach(() => {
  reduit = false
  window.matchMedia = ((media: string) => ({
    media,
    matches: reduit,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  enregistrerMedias([{ url: '/v.jpg', video: '/v.mp4', declinaisons: [] }])
})
afterEach(cleanup)

it('remplace une image qui ne répond pas par un espace propre, avec son texte', () => {
  const { container, rerender } = render(<ImageSite src="/a.jpg" alt="Un collier" />)
  fireEvent.error(container.querySelector('img') as HTMLImageElement)
  expect(container.querySelector('img')).toBeNull()
  expect(screen.getByRole('img', { name: 'Un collier' }).textContent).toBe('Un collier')
  rerender(<ImageSite src="/b.jpg" alt="Un collier" />)
  expect(container.querySelector('img')?.getAttribute('src')).toBe('/b.jpg')
})

it('charge la vidéo du héros, sans son, une fois la page affichée', () => {
  const { container } = render(<VideoHeros image="/v.jpg" />)
  const video = container.querySelector('video')
  expect(video?.getAttribute('src')).toBe('/v.mp4')
  expect(video?.muted).toBe(true)
})

it('garde l’image seule si le visiteur réduit les animations ou économise ses données', () => {
  reduit = true
  expect(render(<VideoHeros image="/v.jpg" />).container.querySelector('video')).toBeNull()
  reduit = false
  Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true })
  expect(render(<VideoHeros image="/v.jpg" />).container.querySelector('video')).toBeNull()
  Reflect.deleteProperty(navigator, 'connection')
})
