/**
 * Dernière étape de la construction.
 *
 * - Mode API (`PUBLIC_DATA_SOURCE=api`, en ligne) : aucune page n'est écrite. Le gabarit part avec
 *   le serveur de pages (`dist-ssr/gabarit.js`, lu par `api/site.js`), qui rend chaque adresse à
 *   la demande avec les données de l'API. Une publication ne demande donc aucune construction.
 * - Sinon (essais sans API) : les pages sont écrites avec les données de départ.
 *
 * `robots.txt` est écrit dans les deux cas à partir de `site.config.json`.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadEnv } from 'vite'
import { lireSecours } from './secours.mjs'

const dist = resolve('dist')
const reglages = { ...loadEnv('production', process.cwd(), 'PUBLIC_'), ...process.env }
const source = reglages.PUBLIC_DATA_SOURCE
const {
  assemblerCoquille,
  assemblerPage,
  creerServeurDuSite,
  ORIGINE_SITE,
  pagesDuSite,
  rendreRoute,
} = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)
const gabarit = await readFile(resolve(dist, 'index.html'), 'utf8')
await writeFile(
  resolve(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${ORIGINE_SITE}/sitemap.xml\n`,
)

if (source === 'api') {
  await writeFile(resolve('dist-ssr/gabarit.js'), `export default ${JSON.stringify(gabarit)}\n`)
  const { origine, versions } = await lireSecours(
    (reglages.PUBLIC_API_URL ?? '').trim().replace(/\/+$/, ''),
  )
  await writeFile(resolve('dist-ssr/secours.js'), `export default ${JSON.stringify(versions)}\n`)
  await verifierSecours(versions)
  console.log(`[secours] contenu du ${versions.fr.genereLe}, lu depuis : ${origine}`)
  // Un fichier `index.html` passerait avant le serveur de pages : l'accueil resterait figé.
  await rm(resolve(dist, 'index.html'))
  console.log(`[pages] rendues à la demande, origine ${ORIGINE_SITE}`)
} else {
  const pages = pagesDuSite()
  for (const { chemin } of pages) {
    const page = await rendreRoute(chemin, ORIGINE_SITE)
    // Sans titre principal, la page est restée en chargement : on ne la livre pas.
    if (!page || !/<h1[\s>]/.test(page.html))
      throw new Error(`[pages] ${chemin} : page incomplète.`)
    // Un bloc révélé par un script en ligne resterait masqué : la politique de sécurité le refuse.
    if (page.html.includes('<script>')) throw new Error(`[pages] ${chemin} : script en ligne.`)
    const cible = resolve(dist, chemin.slice(1), 'index.html')
    await mkdir(dirname(cible), { recursive: true })
    await writeFile(cible, assemblerPage(gabarit, page, ORIGINE_SITE))
  }
  for (const nom of ['404.html', 'coquille.html'])
    await writeFile(resolve(dist, nom), assemblerCoquille(gabarit))
  console.log(`[pages] ${pages.length} page(s) écrites avec les données de départ`)
}

/** Le secours doit vraiment tenir le site debout : toutes les pages, API coupée. */
async function verifierSecours(secours) {
  const serveur = creerServeurDuSite({
    gabarit,
    api: 'http://api.absente',
    origine: ORIGINE_SITE,
    secours,
    memoire: { lire: () => Promise.resolve(null), ecrire: () => Promise.resolve() },
    vider: () => Promise.resolve(),
    arrierePlan: () => {},
    appeler: () => Promise.reject(new Error('API coupée')),
  })
  const alerte = console.warn
  console.warn = () => {}
  const lire = (chemin) => serveur.traiter(new Request(`${ORIGINE_SITE}${chemin}`))
  const plan = await (await lire('/sitemap.xml')).text()
  const chemins = [...plan.matchAll(/<loc>([^<]+)/g)].map(
    ([, adresse]) => new URL(adresse).pathname,
  )
  if (chemins.length < 10) throw new Error('[secours] plan du site trop court')
  for (const chemin of chemins) {
    const page = await lire(chemin)
    if (page.status !== 200 || !/<h1[\s>]/.test(await page.text()))
      throw new Error(`[secours] ${chemin} : page incomplète (${page.status})`)
  }
  console.warn = alerte
  console.log(`[secours] ${chemins.length} pages vérifiées, API coupée`)
}
