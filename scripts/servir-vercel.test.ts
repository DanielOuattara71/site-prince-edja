import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
// @ts-expect-error script Node sans types
import { resoudre } from './servir-vercel.mjs'

/** P11 (audit du 27/12/2026) : les règles réelles de `vercel.json`, sans rien déployer. */
let dist = ''
let regles: unknown
beforeAll(async () => {
  dist = await mkdtemp(join(tmpdir(), 'dist-'))
  for (const f of [
    'index.html',
    '404.html',
    'coquille.html',
    'boutique/index.html',
    'boutique/kowe/index.html',
    'admin/index.html',
    'assets/a.js',
  ]) {
    await mkdir(dirname(join(dist, f)), { recursive: true })
    await writeFile(join(dist, f), f)
  }
  regles = JSON.parse(await readFile(resolve('vercel.json'), 'utf8'))
})
afterAll(() => rm(dist, { recursive: true }))

const lire = async (chemin: string) => {
  const r = await resoudre(dist, regles, chemin)
  return [r.statut, r.cible ?? r.fichier?.slice(dist.length + 1) ?? null]
}

describe('adresses du site', () => {
  it.each([
    ['/', 200, 'index.html'],
    ['/boutique', 200, 'boutique/index.html'],
    ['/boutique/kowe', 200, 'boutique/kowe/index.html'],
    ['/assets/a.js', 200, 'assets/a.js'],
    ['/commande', 200, 'coquille.html'],
    ['/commande/PE-1', 200, 'coquille.html'],
    ['/newsletter/confirmation', 200, 'coquille.html'],
    ['/page-inexistante', 404, '404.html'],
    ['/boutique/inconnue', 404, '404.html'],
    ['/assets/absent.js', 404, '404.html'],
    ['/travailler-ensemble', 308, '/contact'],
  ])('%s → %i', async (chemin, statut, cible) => {
    expect(await lire(chemin)).toEqual([statut, cible])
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
