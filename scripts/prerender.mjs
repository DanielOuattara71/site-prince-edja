/**
 * Prérendu par route (B1) : injecte dans `dist/` un HTML complet par page publique —
 * `<title>`, balises `og:*`, canonical, robots et **contenu** — à partir du rendu SSR
 * (`vite build --ssr src/entry-server.tsx --outDir dist-ssr`).
 *
 * Origine absolue (og:url, canonical, og:image) et chemin de base : `site.config.json`, seul
 * endroit à modifier pour changer de domaine. `sitemap.xml` et `robots.txt` sont écrits ici, à
 * partir des pages réellement publiées et indexables.
 *
 * Aucune dépendance : node uniquement. Il écrit aussi `dist/404.html` (coquille vide) pour
 * qu'une route inconnue rende le 404 stylé du site au lieu de la page 404 de l'hébergeur, et
 * `dist/coquille.html`, servie avec un statut 200 aux seules routes sans HTML propre
 * (`/commande/*`, `/newsletter/*`, voir `vercel.json`). Les deux sont en `noindex`.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const dist = resolve('dist')
const distSsr = resolve('dist-ssr', 'entry-server.js')

const config = JSON.parse(await readFile(resolve('site.config.json'), 'utf8'))
const origine = config.origine.replace(/\/+$/, '')
const adresseBase = `${origine}${config.base.replace(/\/+$/, '')}`

const { routesPubliques, rendreRoute } = await import(new URL(`file://${distSsr}`))

const template = await readFile(resolve(dist, 'index.html'), 'utf8')

const echapperAttribut = (texte) =>
  texte.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const echapperTexte = (texte) =>
  texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Remplace les balises `<title>` et les metas de l'en-tête ; en supprime si absentes côté page. */
function rendreHead(head, balise) {
  // `<title>`
  if (!/<title>[^<]*<\/title>/.test(head)) {
    throw new Error('gabarit : <title> introuvable')
  }
  head = head.replace(/<title>[^<]*<\/title>/, `<title>${echapperTexte(balise.titre)}</title>`)

  const nettoyer = (regex) => {
    head = head.replace(regex, '')
  }
  // metas de base au gabarit que l'on remplace toujours : description, og:title, og:description,
  // og:image (relativisée/absolue) ; la page peut ne pas en porter.
  nettoyer(/<meta name="description"[^>]*>\s*/g)
  nettoyer(/<meta property="og:title"[^>]*>\s*/g)
  nettoyer(/<meta property="og:description"[^>]*>\s*/g)
  nettoyer(/<meta property="og:image"[^>]*>\s*/g)
  nettoyer(/<meta property="og:url"[^>]*>\s*/g)
  nettoyer(/<meta name="robots"[^>]*>\s*/g)
  nettoyer(/<link rel="canonical"[^>]*>\s*/g)

  const ajouts = []
  if (balise.description) {
    ajouts.push(`<meta name="description" content="${echapperAttribut(balise.description)}" />`)
    ajouts.push(
      `<meta property="og:description" content="${echapperAttribut(balise.description)}" />`,
    )
  }
  ajouts.push(
    `<meta name="robots" content="${balise.indexable ? 'index, follow' : 'noindex, follow'}" />`,
  )
  ajouts.push(`<meta property="og:title" content="${echapperAttribut(balise.titre)}" />`)
  if (balise.indexable) {
    ajouts.push(`<meta property="og:url" content="${echapperAttribut(balise.url)}" />`)
    ajouts.push(`<link rel="canonical" href="${echapperAttribut(balise.url)}" />`)
  }
  ajouts.push(
    `<meta property="og:image" content="${echapperAttribut(`${adresseBase}/images/og-prince-edja.jpg`)}" />`,
  )
  return head.replace('</head>', `  ${ajouts.join('\n    ')}\n  </head>`)
}

const routes = routesPubliques()
let ecrites = 0
const manquants = []
const indexables = []

for (const route of routes) {
  const page = await rendreRoute(route, origine)
  if (!page) {
    manquants.push(route)
    continue
  }
  // React Float (`react-dom` `preload()`) laisse ses `<link>` dans le conteneur au SSR, puis
  // les hisse dans `<head>` côté client — la différence vaudrait un #418 à chaque chargement.
  // On les retire ici ; le client les ré-émet lui-même.
  const html = page.html.replace(/<link rel="preload"[^>]*\/?>/g, '')
  // Sans titre principal, la page est restée sur son squelette d'attente : vide pour un moteur
  // de recherche (P1). La construction s'arrête plutôt que de la publier.
  if (!/<h1[\s>]/.test(html)) {
    throw new Error(`[prérendu] ${route} : page sans <h1>, probablement restée en chargement.`)
  }
  let head = rendreHead(template, page)
  head = head.replace('<div id="root"></div>', `<div id="root">${html}</div>`)
  if (route === '/') {
    await writeFile(resolve(dist, 'index.html'), head)
  } else {
    const cible = resolve(dist, route.replace(/^\/+/, ''), 'index.html')
    await mkdir(dirname(cible), { recursive: true })
    await writeFile(cible, head)
  }
  ecrites += 1
  if (page.indexable) indexables.push(page.url)
}

// 404 : coquille vide (le routeur affiche le 404 stylé, sans mismatch d'hydratation).
const coquille = template.replace(
  '</head>',
  '  <meta name="robots" content="noindex, follow" />\n  </head>',
)
await writeFile(resolve(dist, '404.html'), coquille)
await writeFile(resolve(dist, 'coquille.html'), coquille)

await writeFile(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexables.map((url) => `  <url><loc>${echapperTexte(url)}</loc></url>`).join('\n')}
</urlset>
`,
)
await writeFile(
  resolve(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${adresseBase}/sitemap.xml\n`,
)

console.log(`[prérendu] origine ${origine}`)
console.log(`[prérendu] ${ecrites} page(s) sur ${routes.length}, ${manquants.length} ignorée(s)`)
if (manquants.length > 0) {
  console.log('[prérendu] sans balises :', manquants.join(', '))
}
