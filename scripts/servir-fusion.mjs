#!/usr/bin/env node
/**
 * `serve:fusion` — un seul serveur public, RIEN mélangé.
 *
 * Un seul déploiement / une seule façade, mais séparation stricte :
 *   - `prince-edja-api` interne : `/public/api/v1`, `/admin/api/v1`, DB, secrets, Cloudinary
 *   - `serve:dynamic` interne : site public rendu SSR `dist` + `dist-ssr`, TTL, `__PRINCE_DONNEES__`
 *   - admin app séparée (servie ailleurs), pas mélangée à l'API
 *
 * Le code des deux apps reste séparé ; seul HTTP/JSON traverse. Aucun secret n'est exposé au site.
 *
 * Variables (défauts locaux) :
 *   PUBLIC_PORT=8080 API_PORT=3000 SITE_PORT=4174
 *   API_ROOT=../prince-edja-api SITE_ROOT=. PUBLIC_BASE=/site-prince-edja
 *   PUBLIC_ORIGIN=http://127.0.0.1:<PUBLIC_PORT> PUBLIC_API_URL=<origine publique>
 *   PRINCE_API_URL=http://127.0.0.1:<API_PORT> (interne, vers l'API)
 */
import { spawn } from 'node:child_process'
import http from 'node:http'
import https from 'node:https'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE_ROOT = resolve(process.env.SITE_ROOT ?? fileURLToPath(new URL('..', import.meta.url)))
const API_ROOT = resolve(SITE_ROOT, process.env.API_ROOT ?? '../prince-edja-api')
const API_PORT = Number(process.env.API_PORT ?? 3000)
const SITE_PORT = Number(process.env.SITE_PORT ?? 4174)
const PUBLIC_PORT = Number(process.env.PUBLIC_PORT ?? 8080)
const PUBLIC_BASE = (process.env.PUBLIC_BASE ?? '/site-prince-edja').replace(/\/+$/, '')
const PUBLIC_ORIGIN = (
  process.env.PUBLIC_ORIGIN ?? `http://127.0.0.1:${PUBLIC_PORT}`
).replace(/\/+$/, '')
const PRINCE_API_URL = (
  process.env.PRINCE_API_URL ?? process.env.API_URL ?? `http://127.0.0.1:${API_PORT}`
).replace(/\/+$/, '')
const PUBLIC_API_URL = (process.env.PUBLIC_API_URL ?? PUBLIC_ORIGIN).replace(/\/+$/, '')

/** API déjà hébergée (ex. Render) → NE PAS spawner une seconde `prince-edja-api`. */
const PRINCE_API_EXTERNE =
  process.env.SPAWN_API === '0' ||
  (PRINCE_API_URL.startsWith('https://') &&
    !PRINCE_API_URL.includes('127.0.0.1') &&
    !PRINCE_API_URL.includes('localhost'))

const enfants = []
const arreter = () => {
  for (const c of enfants) c.kill('SIGTERM')
}
process.on('SIGINT', () => {
  arreter()
  process.exit(0)
})
process.on('SIGTERM', () => {
  arreter()
  process.exit(0)
})

function lancer(commande, args, cwd, env, nom) {
  const enfant = spawn(commande, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: 'inherit',
  })
  enfant.on('error', (e) => console.error(`[fusion] ${nom} :`, e.message))
  enfants.push(enfant)
  return enfant
}

/** Un service interne est-il demandé par cette URL ? */
function versApi(url) {
  return url.startsWith('/public/api/v1') || url.startsWith('/admin/api/v1')
}

/** Proxy HTTP minimal vers un service interne OU externe. */
function proxy(req, res, cible) {
  const base = typeof cible === 'number' ? `http://127.0.0.1:${cible}` : cible
  const u = new URL(base)
  const transport = u.protocol === 'https:' ? https : http
  const requete = transport.request(
    {
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || (u.protocol === 'https:' ? 443 : 80),
      path: req.url,
      method: req.method,
      headers: { ...req.headers, host: u.host },
    },
    (upstream) => {
      res.writeHead(upstream.statusCode ?? 502, upstream.headers)
      upstream.pipe(res)
    },
  )
  requete.on('error', (e) => {
    res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(`Service indisponible : ${e.message}`)
  })
  req.pipe(requete)
}

// 1. API backend interne UNIQUEMENT si tu ne l'as pas déjà hébergée.
// Si `PRINCE_API_URL=https://backend...` (ou `SPAWN_API=0`), on ne spawne PAS une 2e API.
if (!PRINCE_API_EXTERNE) {
  lancer(
    process.execPath,
    ['dist/index.js'],
    API_ROOT,
    {
      NODE_ENV: process.env.NODE_ENV ?? 'production',
      PORT: String(API_PORT),
      PUBLIC_API_URL,
      PUBLIC_SITE_ORIGIN: PUBLIC_ORIGIN,
      PUBLIC_SITE_URL: `${PUBLIC_ORIGIN}${PUBLIC_BASE}/`,
      ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS ?? PUBLIC_ORIGIN,
      ADMIN_URL: process.env.ADMIN_URL ?? `${PUBLIC_ORIGIN}/admin`,
    },
    'prince-edja-api',
  )
}

// 2. Site dynamique interne. `PUBLIC_API_URL` interne vers l'API ; l'app navigateur a l'origine publique.
lancer(
  process.execPath,
  [resolve(SITE_ROOT, 'scripts/servir-dynamique.mjs')],
  SITE_ROOT,
  {
    PORT: String(SITE_PORT),
    BASE: PUBLIC_BASE,
    PUBLIC_DATA_SOURCE: 'api',
    PUBLIC_API_URL: PRINCE_API_URL,
    PUBLIC_SITE_ORIGIN: PUBLIC_ORIGIN,
    DONNEES_TTL: process.env.DONNEES_TTL ?? '60',
  },
  'serve:dynamic',
)

// 3. Un seul serveur public. `/public` + `/admin/api` → API ; site → `serve:dynamic`.
http
  .createServer((req, res) => {
    const url = req.url ?? '/'
    if (versApi(url)) return proxy(req, res, PRINCE_API_EXTERNE ? PRINCE_API_URL : API_PORT)
    return proxy(req, res, SITE_PORT)
  })
  .listen(PUBLIC_PORT, () => {
    console.log(`[fusion] http://127.0.0.1:${PUBLIC_PORT}${PUBLIC_BASE}`)
    console.log(`[fusion] API interne ${PRINCE_API_URL} ; site interne 127.0.0.1:${SITE_PORT}`)
  })
