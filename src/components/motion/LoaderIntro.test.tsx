import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { SITE } from '@/acces/site'
import { LoaderIntro } from '@/components/motion/LoaderIntro'
import { Header } from '@/components/layout/Header'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { FournisseurPanier } from '@/lib/panier'

let reduit = false

beforeEach(() => {
  reduit = false
  sessionStorage.clear()
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduit && q.includes('reduce'),
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }))
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
})
afterEach(cleanup)
const attendre = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))))
const chargeur = () => screen.queryByRole('status')

it('montre les trois mots, puis le nom, puis se retire', async () => {
  render(<LoaderIntro />)
  const debut = performance.now()
  const vus = new Set<string>()
  // Un mot compte s'il est vraiment lisible, pas seulement présent.
  while (performance.now() - debut < 1750) {
    for (const mot of chargeur()?.querySelectorAll<HTMLElement>('p, h2') ?? [])
      if (mot.tagName === 'H2' || Number(mot.style.opacity) > 0.8) vus.add(mot.textContent!.replace(/[ ….]/g, ''))
    await attendre(16)
  }
  expect([...vus]).toEqual([...SITE.tagline, SITE.name].map((mot) => mot.replace(/[ ….]/g, '')))
  await waitFor(() => expect(chargeur()).toBeNull(), { timeout: 1500 })
  expect(document.querySelector('[data-pan-ocre]')).toBeNull()
  expect(sessionStorage.getItem('pe:intro-jouee')).toBe('1')
})

it('ne se joue qu’au premier chargement', async () => {
  sessionStorage.setItem('pe:intro-jouee', '1')
  render(<LoaderIntro />)
  await attendre(60)
  expect(chargeur()).toBeNull()
})

it('un clic sur le logo ne le rejoue pas : le rideau suffit', async () => {
  sessionStorage.setItem('pe:intro-jouee', '1')
  render(
    <FournisseurLangue>
      <MemoryRouter initialEntries={['/contact']}>
        <FournisseurPanier>
          <LoaderIntro />
          <Header />
        </FournisseurPanier>
      </MemoryRouter>
    </FournisseurLangue>,
  )
  await attendre(60)
  fireEvent.click(screen.getByRole('link', { name: 'Prince Edja · Accueil' }))
  await attendre(60)
  expect(chargeur()).toBeNull()
})
