import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { AnimatedOutlet } from '@/App'
import { Rideau } from '@/components/motion/Rideau'
import { avecRideau, depuisCarte } from '@/lib/trajets-rideau'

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
    // Le fondu des pages passe aussi par `animate` : seul le rideau est piloté à la main.
    if (this.closest('[data-rideau]')) encours.push(fin)
    else fin()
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
              <Link to="/boutique/kowe" state={depuisCarte('bijou')}>
                carte bijou
              </Link>
              <Link to="/boutique/oba">bijou suivant</Link>
              <Link to="/contact">menu contact</Link>
              <Link to="/?page=2">menu page 2</Link>
              <AnimatedOutlet />
            </Rideau>
          }
        >
          <Route index element={<p>accueil</p>} />
          <Route path="/boutique" element={<p>boutique</p>} />
          <Route path="/commande" element={<p>panier</p>} />
          <Route path="/contact" element={<p>contact</p>} />
          <Route path="/boutique/:objet" element={<p>fiche</p>} />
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

it('se lève au clic sur une carte', async () => {
  ouvrir()
  fireEvent.click(screen.getByText('carte bijou'))
  expect(rideau()).toBe('visible')
  await finir()
  expect(await screen.findByText('fiche')).toBeTruthy()
  await ouverture()
  expect(rideau()).toBe('hidden')
})

it('un clic ailleurs pendant la montée change la destination, ou annule le rideau', async () => {
  ouvrir()
  fireEvent.click(screen.getByText('menu boutique'))
  fireEvent.click(screen.getByText('carte bijou'))
  expect(rideau()).toBe('visible')
  fireEvent.click(screen.getByText('menu contact'))
  expect(rideau()).toBe('hidden')
  expect(window.location.pathname).toBe('/contact')
})

it.each([
  ['une autre page du menu', 'menu contact', '/contact'],
  ['le bijou suivant', 'bijou suivant', '/boutique/oba'],
  ['le panier', 'menu panier', '/commande'],
  ['une autre vue de la même page', 'menu page 2', '/'],
])('n’apparaît pas vers %s', async (_, lien, chemin) => {
  ouvrir()
  fireEvent.click(screen.getByText(lien))
  expect(encours).toHaveLength(0)
  expect(window.location.pathname).toBe(chemin)
})

it('la liste d’autorisation : ces trajets, et aucun autre', () => {
  expect(avecRideau('/', '/boutique')).toBe(true)
  expect(avecRideau('/boutique', '/')).toBe(true)
  expect(avecRideau('/xplore', '/xplore/le-fleuve', depuisCarte('episode'))).toBe(true)
  expect(avecRideau('/journal/a', '/journal/b', depuisCarte('article'))).toBe(true)
  expect(avecRideau('/', '/boutique/kowe', depuisCarte('bijou'))).toBe(true)
  for (const [de, vers] of [
    ['/', '/xplore'],
    ['/journal', '/boutique'],
    ['/journal', '/'],
    ['/boutique/kowe', '/boutique'],
    ['/boutique/kowe', '/boutique/oba'],
    ['/boutique', '/commande'],
    ['/', '/xplore/le-fleuve'],
  ])
    expect(avecRideau(de, vers), `${de} → ${vers}`).toBe(false)
  // Une carte ne sert pas de passe-partout.
  expect(avecRideau('/', '/contact', depuisCarte('bijou'))).toBe(false)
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
  await attendre(100) // le fondu démarre : lui seul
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
