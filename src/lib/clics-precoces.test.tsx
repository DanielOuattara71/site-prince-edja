import { act, lazy, Suspense, useEffect, useState, type ComponentType } from 'react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { prerender } from 'react-dom/static'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { annoncerPret } from './clics-precoces'
import script from '../../public/clics.js?raw'

const menu = vi.fn()
const ajouts = vi.fn()
const envois = vi.fn()
let racine: Root | undefined

beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true))
afterEach(async () => {
  await act(async () => racine?.unmount())
  document.body.innerHTML = ''
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

function Fiche() {
  const [quantite, setQuantite] = useState(1)
  const [ajoutee, setAjoutee] = useState(false)
  const [nom, setNom] = useState('')
  const [accord, setAccord] = useState(false)
  const [motif, setMotif] = useState('a')
  useEffect(() => annoncerPret('page'), [])
  return (
    <main id="contenu">
      <button onClick={() => setQuantite(quantite + 1)}>Plus</button>
      <button
        onClick={() => {
          setAjoutee(!ajoutee)
          ajouts(quantite)
        }}
      >
        {ajoutee ? 'Retirer' : 'Ajouter'}
      </button>
      <input id="nom" value={nom} onChange={(e) => setNom(e.target.value)} />
      <input
        id="accord"
        type="checkbox"
        checked={accord}
        onChange={(e) => setAccord(e.target.checked)}
      />
      <select id="motif" value={motif} onChange={(e) => setMotif(e.target.value)}>
        <option>a</option>
        <option>b</option>
      </select>
      <button onClick={() => envois({ nom, accord, motif })}>Envoyer</button>
    </main>
  )
}
function Site({ Page }: { Page: ComponentType }) {
  useEffect(() => annoncerPret('cadre'), [])
  return (
    <>
      <button onClick={menu}>Menu</button>
      <Suspense fallback="…">
        <Page />
      </Suspense>
    </>
  )
}
const bouton = (nom: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent === nom)!
const patienter = () => act(async () => void (await new Promise((r) => setTimeout(r, 30))))

/** La page dessinée par le serveur, dont le code arrive quand on appelle `livrer`. */
async function ouvrir() {
  const { prelude } = await prerender(<Site Page={Fiche} />)
  document.body.innerHTML = `<div id="root">${await new Response(prelude).text()}</div>`
  new Function(script)()
  let livrer = () => {}
  const Page = lazy(
    () => new Promise<{ default: ComponentType }>((r) => (livrer = () => r({ default: Fiche }))),
  )
  return {
    demarrer: () =>
      act(
        async () =>
          void (racine = hydrateRoot(document.getElementById('root')!, <Site Page={Page} />)),
      ),
    livrer: () => act(async () => livrer()),
  }
}

it('un clic fait avant l’arrivée du code est rejoué, une seule fois, dans l’ordre', async () => {
  const { demarrer, livrer } = await ouvrir()
  bouton('Menu').click()
  bouton('Plus').click()
  bouton('Ajouter').click()
  await demarrer()
  // Le visiteur insiste : pour lui, c'est toujours le même geste.
  bouton('Ajouter').click()
  await patienter()
  expect(menu).toHaveBeenCalledTimes(1)
  expect(ajouts).not.toHaveBeenCalled()
  expect(bouton('Ajouter').hasAttribute('data-attente')).toBe(true)

  await livrer()
  await patienter()
  expect(ajouts.mock.calls).toEqual([[2]])
  expect(bouton('Retirer').hasAttribute('data-attente')).toBe(false)
})

it('une fois la page prête, chaque clic agit aussitôt, une fois', async () => {
  const { demarrer, livrer } = await ouvrir()
  await demarrer()
  await patienter()
  await act(async () => bouton('Menu').click())
  expect(menu).toHaveBeenCalledTimes(1)
  await livrer()
  await patienter()
  await act(async () => bouton('Ajouter').click())
  await act(async () => bouton('Retirer').click())
  expect(ajouts).toHaveBeenCalledTimes(2)
})

it('un formulaire rempli avant l’arrivée du code garde sa saisie', async () => {
  const { demarrer, livrer } = await ouvrir()
  const champ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
  const saisir = (e: HTMLInputElement | HTMLSelectElement, valeur: string) => {
    e.value = valeur
    e.dispatchEvent(new Event('input', { bubbles: true }))
  }
  saisir(champ<HTMLInputElement>('nom'), 'A')
  saisir(champ<HTMLInputElement>('nom'), 'Awa')
  saisir(champ<HTMLSelectElement>('motif'), 'b')
  champ<HTMLInputElement>('accord').click()
  bouton('Envoyer').click()
  await demarrer()
  await livrer()
  await patienter()
  expect(champ<HTMLInputElement>('nom').value).toBe('Awa')
  expect(envois.mock.calls).toEqual([[{ nom: 'Awa', accord: true, motif: 'b' }]])
})
