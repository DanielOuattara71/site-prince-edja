import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Reveal } from './Reveal'
import { Stagger } from './Stagger'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

/** « Réduire les animations » n'est connu qu'après le montage : le contenu ne doit pas être recréé. */
it.each([
  ['Reveal', Reveal],
  ['Stagger', Stagger],
])('%s garde une saisie quand les animations sont réduites', async (_nom, Enveloppe) => {
  vi.stubGlobal('matchMedia', (requete: string) => ({
    matches: requete.includes('reduce'),
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }))
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  const montages = vi.fn()
  render(
    <Enveloppe>
      <input aria-label="Nom" ref={(e) => void (e && montages())} />
    </Enveloppe>,
  )
  expect(montages).toHaveBeenCalledTimes(1)
  // Visible sans défilement ni attente.
  const champ = screen.getByLabelText('Nom')
  await vi.waitFor(() => {
    for (let e: HTMLElement | null = champ; e; e = e.parentElement)
      expect(e.style.opacity || '1').toBe('1')
  })
})
