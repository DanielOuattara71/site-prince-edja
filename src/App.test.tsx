import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import { AnimatedOutlet } from '@/App'

/** Une page ouverte par un lien ne se monte qu'une fois : sinon la saisie en cours est perdue. */
afterEach(cleanup)

it('monte la page suivante une seule fois', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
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
