import { describe, expect, it } from 'vitest'
import { matchPath } from 'react-router'
import app from '@/App.tsx?raw'
import { filDariane } from '@/data/navigation'

// L'accueil est la route `index`.
const ROUTES = ['/', ...[...app.matchAll(/path="(\/[^"]*)"/g)].map((m) => m[1]!)]

describe('fil d’Ariane', () => {
  it.each(['/destinations/le-fleuve', '/projets/route-du-masa', '/xplore/le-fleuve', '/journal/a'])(
    '%s : chaque lien du fil mène à une page qui existe',
    (chemin) => {
      for (const { to } of filDariane(chemin)) {
        const page = to.split('#')[0]!
        expect(
          ROUTES.some((route) => matchPath(route, page)),
          to,
        ).toBe(true)
      }
    },
  )
})
