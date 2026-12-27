import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import { AnimatedOutlet } from '@/App'

afterEach(cleanup)
beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal('scrollY', 0)
  vi.stubGlobal('scrollTo', ({ top }: ScrollToOptions) => vi.stubGlobal('scrollY', top))
})

/** Une page ouverte par un lien ne se monte qu'une fois : sinon la saisie en cours est perdue. */
it('monte la page suivante une seule fois', async () => {
  const monte = vi.fn()
  function Suivante() {
    useEffect(() => {
      monte()
    }, [])
    return <p>suivante</p>
  }
  function Depart() {
    const aller = useNavigate()
    return <button onClick={() => void aller('/b')}>aller</button>
  }
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AnimatedOutlet />}>
          <Route index element={<Depart />} />
          <Route path="/b" element={<Suivante />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
  screen.getByRole('button').click()
  await waitFor(() => expect(screen.getByText('suivante')).toBeTruthy(), { timeout: 3000 })
  await new Promise((r) => setTimeout(r, 600))
  expect(monte).toHaveBeenCalledTimes(1)
})

function Retour() {
  const aller = useNavigate()
  return <button onClick={() => void aller(-1)}>retour</button>
}
const site = (
  <MemoryRouter>
    <Routes>
      <Route element={<AnimatedOutlet />}>
        <Route
          index
          element={
            <>
              <Link to="/b">page</Link>
              <Link to="/?page=2">suite</Link>
              <Retour />
              <Link to="/b#audience">ancre</Link>
            </>
          }
        />
        <Route
          path="/b"
          element={
            <>
              <Retour />
              <section id="audience">Audience</section>
            </>
          }
        />
      </Route>
    </Routes>
  </MemoryRouter>
)

it('ouvre une page en haut, et le retour rend la position quittée', async () => {
  render(site)
  vi.stubGlobal('scrollY', 830)
  fireEvent.click(screen.getByText('page'))
  await screen.findByText('Audience', {}, { timeout: 3000 })
  expect(window.scrollY).toBe(0)
  fireEvent.click(screen.getByText('retour'))
  await screen.findByText('page', {}, { timeout: 3000 })
  expect(window.scrollY).toBe(830)
})

it('le retour rend aussi la position dans une liste paginée', () => {
  render(site)
  vi.stubGlobal('scrollY', 400)
  fireEvent.click(screen.getByText('suite'))
  vi.stubGlobal('scrollY', 90)
  fireEvent.click(screen.getByText('retour'))
  expect(window.scrollY).toBe(400)
})

it('atteint une ancre située sur une autre page', async () => {
  const atteintes: string[] = []
  Element.prototype.scrollIntoView = function () {
    atteintes.push(this.id)
  }
  render(site)
  fireEvent.click(screen.getByText('ancre'))
  await screen.findByText('Audience', {}, { timeout: 3000 })
  await waitFor(() => expect(atteintes).toEqual(['audience']))
})
