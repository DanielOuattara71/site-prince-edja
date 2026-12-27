import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { AnimatedOutlet } from '@/App'
import { Rideau } from '@/components/motion/Rideau'

/** Animations pilotées à la main : `finir()` termine celles qui sont en cours. */
let encours: (() => void)[] = []
const finir = () => act(async () => encours.splice(0).forEach((f) => f()))
const attendre = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))))
/** Attend que le rideau commence à s'ouvrir, puis termine sa sortie. */
const ouverture = async () => {
  await waitFor(() => expect(encours).toHaveLength(1), { timeout: 4000 })
  await finir()
}
let reduit = false

beforeEach(() => {
  encours = []
  reduit = false
  window.history.replaceState(null, '', '/')
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduit && q.includes('reduce'),
    addEventListener() {},
    removeEventListener() {},
  }))
  vi.stubGlobal('scrollTo', () => {})
  Element.prototype.getAnimations = () => []
  Element.prototype.animate = function () {
    let fin!: () => void
    const finished = new Promise<void>((r) => (fin = r))
    encours.push(fin)
    return { finished, cancel() {} } as unknown as Animation
  }
})
afterEach(() => {
  cleanup()
  delete (Element.prototype as Partial<Element>).animate
})

const ouvrir = () =>
  render(
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <Rideau>
              <Link to="/boutique">menu boutique</Link>
              <Link to="/commande">menu panier</Link>
              <Link to="/ancien">menu ancien</Link>
              <Link to="/?page=2">menu page 2</Link>
              <AnimatedOutlet />
            </Rideau>
          }
        >
          <Route index element={<p>accueil</p>} />
          <Route path="/boutique" element={<p>boutique</p>} />
          <Route path="/commande" element={<p>panier</p>} />
          <Route path="/ancien" element={<Navigate to="/boutique" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>,
  )
const rideau = () => document.querySelector<HTMLElement>('[data-rideau]')!.style.visibility

it('couvre l’écran, change de page derrière, puis s’ouvre', async () => {
  ouvrir()
  fireEvent.click(screen.getByText('menu boutique'))
  expect(rideau()).toBe('visible')
  await attendre(50)
  // Tant que le rideau monte, l'ancienne page et l'ancienne adresse restent.
  expect(window.location.pathname).toBe('/')
  expect(screen.getByText('accueil')).toBeTruthy()
  await finir()
  expect(window.location.pathname).toBe('/boutique')
  expect(await screen.findByText('boutique')).toBeTruthy()
  expect(rideau()).toBe('visible')
  await ouverture()
  expect(rideau()).toBe('hidden')
})

it('suit une page redirigée jusqu’à sa vraie destination', async () => {
  ouvrir()
  fireEvent.click(screen.getByText('menu ancien'))
  await finir()
  expect(await screen.findByText('boutique')).toBeTruthy()
  await ouverture()
  expect(rideau()).toBe('hidden')
})

it('change de destination si le visiteur clique ailleurs pendant la montée', async () => {
  ouvrir()
  fireEvent.click(screen.getByText('menu ancien'))
  fireEvent.click(screen.getByText('menu boutique'))
  await finir()
  expect(window.location.pathname).toBe('/boutique')
})

it.each([
  ['le panier', 'menu panier', '/commande'],
  ['une autre vue de la même page', 'menu page 2', '/'],
])('n’apparaît pas vers %s', async (_, lien, chemin) => {
  ouvrir()
  fireEvent.click(screen.getByText(lien))
  expect(encours).toHaveLength(0)
  expect(window.location.pathname).toBe(chemin)
})

it('s’ouvre au bout de 2,5 s même si la page n’arrive pas', async () => {
  render(
    <BrowserRouter>
      <Rideau precharger={() => new Promise(() => {})}>
        <Link to="/boutique">menu boutique</Link>
      </Rideau>
    </BrowserRouter>,
  )
  fireEvent.click(screen.getByText('menu boutique'))
  await finir()
  await attendre(2300)
  expect(encours).toHaveLength(0)
  await attendre(400)
  expect(window.location.pathname).toBe('/boutique')
  expect(encours).toHaveLength(1)
  await finir()
  expect(rideau()).toBe('hidden')
})

it('n’apparaît pas en quittant le panier', async () => {
  window.history.replaceState(null, '', '/commande')
  ouvrir()
  fireEvent.click(screen.getByText('menu boutique'))
  expect(window.location.pathname).toBe('/boutique')
})

it('n’apparaît pas si les animations sont réduites', () => {
  reduit = true
  ouvrir()
  fireEvent.click(screen.getByText('menu boutique'))
  expect(encours).toHaveLength(0)
  expect(window.location.pathname).toBe('/boutique')
})

/** Le retour arrière est asynchrone : on attend l'événement, pas une durée. */
const reculer = () =>
  act(async () => {
    const fait = new Promise((r) => window.addEventListener('popstate', r, { once: true }))
    window.history.back()
    await fait
  })

it('n’apparaît pas avec le bouton retour', async () => {
  ouvrir()
  fireEvent.click(screen.getByText('menu panier'))
  expect(window.location.pathname).toBe('/commande')
  await reculer()
  expect(window.location.pathname).toBe('/')
  expect(encours).toHaveLength(0)
  expect(rideau()).toBe('hidden')
})

it('laisse la main au bouton retour pendant qu’il monte', async () => {
  ouvrir()
  fireEvent.click(screen.getByText('menu page 2'))
  fireEvent.click(screen.getByText('menu boutique'))
  expect(rideau()).toBe('visible')
  await reculer()
  expect(rideau()).toBe('hidden')
  await finir()
  await attendre(50)
  expect(window.location.pathname).toBe('/')
})
