import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { refusFichier } from '@/api/schemas/medias'
import { PointCadrage } from './PointCadrage'

afterEach(cleanup)

it('se règle au clavier et montre le résultat dans les aperçus', () => {
  const surChange = vi.fn()
  const { container } = render(
    <PointCadrage url="/a.jpg" valeur={{ x: 20, y: 70 }} surChange={surChange} desactive={false} />,
  )
  fireEvent.change(screen.getByLabelText(/Horizontal/), { target: { value: '35' } })
  expect(surChange).toHaveBeenCalledWith({ x: 35, y: 70 })
  const apercus = [...container.querySelectorAll('li img')] as HTMLImageElement[]
  expect(apercus.map((i) => i.style.objectPosition)).toEqual(['20% 70%', '20% 70%', '20% 70%'])
})

it('dit la limite de poids ou les formats avant l’envoi', () => {
  const mo = 1024 * 1024
  expect(refusFichier({ type: 'image/jpeg', size: 12 * mo })).toContain('12 Mo pour 10 Mo permis')
  expect(refusFichier({ type: 'video/mp4', size: 31 * mo })).toContain('31 Mo pour 30 Mo permis')
  expect(refusFichier({ type: 'text/plain', size: 10 })).toContain('Formats possibles')
  expect(refusFichier({ type: 'video/mp4', size: 5 * mo })).toBeNull()
})
