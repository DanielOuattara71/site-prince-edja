import { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { FournisseurDemande, useDemande } from './demande'
import { FournisseurPanier } from './panier'
import { usePanier } from './panier-contexte'

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

function Compteurs() {
  const { nombre } = usePanier()
  const { pieces } = useDemande()
  return (
    <p>
      {nombre} et {pieces.length}
    </p>
  )
}
const page = (
  <FournisseurPanier>
    <FournisseurDemande>
      <Compteurs />
    </FournisseurDemande>
  </FournisseurPanier>
)

it('un panier déjà rempli n’abîme pas la page rendue par le serveur', async () => {
  const hote = document.createElement('div')
  hote.innerHTML = renderToString(page)
  localStorage.setItem('pe_panier_achat', JSON.stringify([{ slug: 'a', varianteId: 'v', nom: 'A', quantite: 2, prixIndicatif: 1 }]))
  localStorage.setItem('pe_demande_pieces', JSON.stringify([{ slug: 'a', nom: 'A' }]))
  const erreurs = vi.fn()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const racine = await act(async () => hydrateRoot(hote, page, { onRecoverableError: erreurs }))
  expect(erreurs).not.toHaveBeenCalled()
  expect(hote.textContent).toBe('2 et 1')
  await act(async () => racine.unmount())
})
