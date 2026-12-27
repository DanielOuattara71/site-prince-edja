import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
// @ts-expect-error script Node sans types
import { entetesDe, resoudre } from './servir-vercel.mjs'

/** P11 (audit du 27/12/2026) : les règles réelles de `vercel.json`, sans rien déployer. */
let dist = ''
let regles: unknown
beforeAll(async () => {
  dist = await mkdtemp(join(tmpdir(), 'dist-'))
  for (const f of ['admin/index.html', 'assets/a.js']) {
    await mkdir(dirname(join(dist, f)), { recursive: true })
    await writeFile(join(dist, f), f)
  }
  regles = JSON.parse(await readFile(resolve('vercel.json'), 'utf8'))
})
afterAll(() => rm(dist, { recursive: true }))

const lire = async (chemin: string) => {
  const r = await resoudre(dist, regles, chemin)
  if (r.serveur) return ['serveur de pages']
  return [r.statut, r.cible ?? r.fichier?.slice(dist.length + 1) ?? null]
}

describe('adresses du site', () => {
  it.each([
    ['/assets/a.js', [200, 'assets/a.js']],
    ['/', ['serveur de pages']],
    ['/boutique/kowe', ['serveur de pages']],
    ['/commande/PE-1', ['serveur de pages']],
    ['/page-inexistante', ['serveur de pages']],
    ['/donnees.json', ['serveur de pages']],
    ['/travailler-ensemble', [308, '/contact']],
  ])('%s', async (chemin, attendu) => {
    expect(await lire(chemin)).toEqual(attendu)
  })
})

it('renvoie les anciennes adresses GitHub Pages vers les nouvelles', async () => {
  expect(await lire('/site-prince-edja')).toEqual([308, '/'])
  expect(await lire('/site-prince-edja/boutique/kowe')).toEqual([308, '/boutique/kowe'])
})

it('garde l’admin et ses écrans', async () => {
  expect(await lire('/admin')).toEqual([200, 'admin/index.html'])
  expect(await lire('/admin/boutique/commandes')).toEqual([200, 'admin/index.html'])
})

it('protège les pages, sans imposer les règles du site à l’admin', () => {
  const page = entetesDe(regles, '/boutique')
  expect(page['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(page['content-security-policy']).not.toContain("script-src 'self' 'unsafe")
  expect(page['x-content-type-options']).toBe('nosniff')
  const admin = entetesDe(regles, '/admin/boutique')
  expect(admin['content-security-policy']).toBeUndefined()
  expect(admin['x-frame-options']).toBe('DENY')
  expect(entetesDe(regles, '/assets/a.js')['cache-control']).toContain('immutable')
})
