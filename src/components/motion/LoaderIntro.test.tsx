import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LoaderIntro } from '@/components/motion/LoaderIntro'
import { Header } from '@/components/layout/Header'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { FournisseurPanier } from '@/lib/panier'

let sorties: { element: Element; vers: unknown; finir: () => void }[] = []
let reduit = false

beforeEach(() => {
  sorties = []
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
  Element.prototype.animate = function (etapes) {
    let finir!: () => void
    const finished = new Promise<void>((r) => (finir = r))
    const vers = (etapes as Keyframe[]).at(-1)?.transform
    if (String(vers).includes('-100%')) sorties.push({ element: this, vers, finir })
    return { finished, cancel() {} } as unknown as Animation
  }
})
afterEach(() => {
  cleanup()
  delete (Element.prototype as Partial<Element>).animate
})
const attendre = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))))
const chargeur = () => screen.queryByRole('status')

it('sort par le haut, suivi du pan ocre, puis disparaît', async () => {
  render(<LoaderIntro />)
  await attendre(1500)
  expect(sorties).toHaveLength(0)
  await attendre(500)
  // L'écran de chargement et le pan ocre : deux sorties vers le haut, pas une disparition sèche.
  expect(sorties).toHaveLength(2)
  expect(sorties.some((s) => s.element === chargeur())).toBe(true)
  expect(sessionStorage.getItem('pe:intro-jouee')).toBe('1')
  await act(async () => sorties.forEach((s) => s.finir()))
  expect(chargeur()).toBeNull()
  expect(document.querySelector('[data-pan-ocre]')).toBeNull()
})

it('ne se joue qu’au premier chargement', async () => {
  sessionStorage.setItem('pe:intro-jouee', '1')
  render(<LoaderIntro />)
  await attendre(60)
  expect(chargeur()).toBeNull()
  expect(sorties).toHaveLength(0)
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
