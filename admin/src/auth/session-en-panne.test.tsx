import { fireEvent, render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API } from '@/api/mocks/reponses'
import { App } from '@/app/App'
import { connecter, serveur, utiliserFauxServeur } from '@/test/faux-serveur'

/** Serveur indisponible à l'ouverture : un message et « Réessayer », jamais une page blanche. */
utiliserFauxServeur()

it('dit que le serveur ne répond pas, puis repart', async () => {
  await connecter('admin')
  serveur.use(http.get(`${API}/auth/moi`, () => HttpResponse.error()))
  render(<App />)
  const reessayer = await screen.findByRole('button', { name: /Réessayer/ })
  serveur.resetHandlers()
  fireEvent.click(reessayer)
  expect(await screen.findByRole('navigation', { name: /principal/i })).toBeTruthy()
})
