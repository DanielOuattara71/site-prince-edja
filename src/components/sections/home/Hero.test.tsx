import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { Hero } from './Hero'

vi.stubGlobal('matchMedia', (media: string) => ({
  media,
  matches: media.includes('prefers-reduced-motion'),
  addEventListener() {},
  removeEventListener() {},
}))

it('animations réduites : la phrase et les boutons du haut restent visibles', () => {
  const { container } = render(
    <FournisseurLangue>
      <MemoryRouter>
        <Hero />
      </MemoryRouter>
    </FournisseurLangue>,
  )
  expect(screen.getAllByRole('link')).toHaveLength(2)
  const masques = [...container.querySelectorAll<HTMLElement>('*')].filter(
    (element) => element.style.opacity === '0',
  )
  expect(masques.map((element) => element.textContent)).toEqual([])
})
