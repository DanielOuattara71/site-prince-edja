import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { FenetreNewsletter } from './FenetreNewsletter'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)

const DELAI = 60_000

/** Minuteur piloté, hors `requestAnimationFrame` : l'animation de sortie de la
 *  fenêtre doit pouvoir tourner sur les frames réelles du navigateur/jsdom. */
function minuteur() {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
}

let aller: ReturnType<typeof useNavigate>
function Navigation() {
  aller = useNavigate()
  return null
}

function renderFenetre(chemin = '/') {
  return render(
    <FournisseurLangue>
      <MemoryRouter basename="/site-prince-edja" initialEntries={[`/site-prince-edja${chemin}`]}>
        <Navigation />
        <FenetreNewsletter />
      </MemoryRouter>
    </FournisseurLangue>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** Laisse l'animation de sortie d'AnimatePresence (frames réelles) se dérouler. */
async function laisseSortir() {
  await act(async () => {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve())
    })
  })
}

describe('FenetreNewsletter', () => {
  it('s’ouvre sur l’accueil avec un basename après le minuteur de présence', () => {
    minuteur()
    renderFenetre()

    expect(screen.queryByRole('dialog')).toBeNull()

    act(() => {
      vi.advanceTimersByTime(DELAI)
    })

    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  it('se ferme via le bouton ✕', async () => {
    minuteur()
    renderFenetre()
    act(() => {
      vi.advanceTimersByTime(DELAI)
    })

    fireEvent.click(screen.getByRole('button', { name: 'Fermer la fenêtre' }))
    await laisseSortir()

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('se ferme avec Échap', async () => {
    minuteur()
    renderFenetre()
    act(() => {
      vi.advanceTimersByTime(DELAI)
    })

    fireEvent.keyDown(window, { key: 'Escape' })
    await laisseSortir()

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('amène le focus dans la fenêtre à l’ouverture et le rend à l’élément précédent à la fermeture', async () => {
    minuteur()
    renderFenetre()

    const antecedent = document.createElement('button')
    antecedent.textContent = 'Ancrage'
    document.body.appendChild(antecedent)
    antecedent.focus()

    act(() => {
      vi.advanceTimersByTime(DELAI)
    })

    const boutonFermer = screen.getByRole('button', { name: 'Fermer la fenêtre' })
    expect(document.activeElement).toBe(boutonFermer)

    fireEvent.click(boutonFermer)
    await laisseSortir()

    expect(document.activeElement).toBe(antecedent)
    antecedent.remove()
  })

  it('refuse l’inscription sans consentement', () => {
    minuteur()
    renderFenetre()
    act(() => {
      vi.advanceTimersByTime(DELAI)
    })

    fireEvent.change(screen.getByLabelText('Prénom'), { target: { value: 'Nadia' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'nadia@example.com' } })

    const formulaire = screen.getByRole('dialog').querySelector('form')
    if (!formulaire) throw new Error('Formulaire introuvable dans la fenêtre')

    fireEvent.submit(formulaire)

    expect(
      screen.queryByText(
        'Inscription enregistrée. L’e-mail de confirmation vous suivra dès que le service d’envoi sera prêt.',
      ),
    ).toBeNull()
    expect(window.localStorage.getItem('pe_newsletter_intentions')).toBeNull()
  })

  it('une fois fermée elle ne revient pas dans l’onglet, mais revient dans un nouvel onglet', async () => {
    minuteur()
    renderFenetre()
    act(() => {
      vi.advanceTimersByTime(DELAI)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Fermer la fenêtre' }))
    await laisseSortir()

    expect(window.sessionStorage.getItem('pe_newsletter_modale_session')).toBe('1')
    cleanup()

    // Même onglet : le marqueur de session persiste, la fenêtre reste fermée.
    renderFenetre()
    act(() => {
      vi.advanceTimersByTime(DELAI)
    })
    expect(screen.queryByRole('dialog')).toBeNull()
    cleanup()

    // Nouvel onglet : sessionStorage vierge, la fenêtre reparaît après le même délai.
    window.sessionStorage.clear()
    renderFenetre()
    act(() => {
      vi.advanceTimersByTime(DELAI)
    })
    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  const passer = (duree: number) => act(() => void vi.advanceTimersByTime(duree))

  it('laisse une minute de lecture avant de s’ouvrir', () => {
    minuteur()
    renderFenetre()
    passer(DELAI - 1000)
    expect(screen.queryByRole('dialog')).toBeNull()
    passer(1000)
    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  it('ne s’ouvre jamais pendant une commande, et recompte une minute après', async () => {
    minuteur()
    renderFenetre('/commande')
    passer(DELAI * 10)
    expect(screen.queryByRole('dialog')).toBeNull()

    await act(async () => aller('/commande/PE-1'))
    passer(DELAI * 10)
    expect(screen.queryByRole('dialog')).toBeNull()

    await act(async () => aller('/boutique'))
    passer(DELAI - 1000)
    expect(screen.queryByRole('dialog')).toBeNull()
    passer(1000)
    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  it('attend que le visiteur ait fini d’écrire ou fermé une autre fenêtre', () => {
    minuteur()
    renderFenetre()
    const champ = document.body.appendChild(document.createElement('textarea'))
    champ.focus()
    passer(DELAI * 2)
    expect(screen.queryByRole('dialog')).toBeNull()

    champ.remove()
    const autre = document.body.appendChild(document.createElement('div'))
    autre.setAttribute('role', 'dialog')
    passer(DELAI)
    expect(screen.queryAllByRole('dialog')).toEqual([autre])

    autre.remove()
    passer(10_000)
    expect(screen.getByRole('dialog')).toBeTruthy()
  })
})
