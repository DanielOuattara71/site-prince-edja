/** Assemblage du document : gabarit construit par Vite + page rendue + balises + données. */
import { IMAGE_PARTAGE } from '@/lib/images'
import { ID_DONNEES, type Instantane } from '@/acces/source'
import type { PageRendue } from '@/entry-server'

const attribut = (texte: string) =>
  texte.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const contenuTexte = (texte: string) =>
  texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** JSON sans danger dans une balise : `</script>` ne peut pas s'y former. */
const json = (valeur: unknown) => JSON.stringify(valeur).replace(/</g, '\\u003c')

/** Balises du gabarit que chaque page réécrit. */
const A_REMPLACER = [
  /<meta\s+name="(?:description|robots)"[^>]*>\s*/g,
  /<meta\s+property="og:(?:title|description|image|url)"[^>]*>\s*/g,
  /<link\s+rel="canonical"[^>]*>\s*/g,
]

const inserer = (html: string, repere: string, ajout: string) => {
  if (!html.includes(repere)) throw new Error(`Gabarit : « ${repere} » introuvable.`)
  return html.replace(repere, () => ajout)
}

const donnees = (instantane: Instantane | null) =>
  instantane
    ? `<script type="application/json" id="${ID_DONNEES}">${json(instantane)}</script>\n  </body>`
    : '</body>'

export function assemblerPage(
  gabarit: string,
  page: PageRendue,
  origine: string,
  instantane: Instantane | null = null,
): string {
  let html = gabarit
  for (const motif of A_REMPLACER) html = html.replace(motif, '')
  const image = new URL(page.image ?? IMAGE_PARTAGE, origine).href
  const balises = [
    `<title>${contenuTexte(page.titre)}</title>`,
    ...(page.description
      ? [
          `<meta name="description" content="${attribut(page.description)}" />`,
          `<meta property="og:description" content="${attribut(page.description)}" />`,
        ]
      : []),
    `<meta name="robots" content="${page.indexable ? 'index, follow' : 'noindex, follow'}" />`,
    `<meta property="og:title" content="${attribut(page.titre)}" />`,
    ...(page.indexable
      ? [
          `<meta property="og:url" content="${attribut(page.url)}" />`,
          `<link rel="canonical" href="${attribut(page.url)}" />`,
        ]
      : []),
    `<meta property="og:image" content="${attribut(image)}" />`,
    ...page.donneesStructurees.map(
      (bloc) => `<script type="application/ld+json" data-serveur>${json(bloc)}</script>`,
    ),
  ]
  // React Float laisse ses `<link rel="preload">` dans le conteneur ; côté navigateur il les hisse
  // dans l'en-tête, d'où une erreur d'hydratation (#418). On fait comme lui : l'image principale
  // est ainsi demandée avant le JavaScript.
  const prechargements: string[] = []
  const contenu = page.html.replace(/<link rel="preload"[^>]*\/?>/g, (lien) => {
    prechargements.push(lien)
    return ''
  })
  html = html.replace(/<title>[^<]*<\/title>\s*/, '')
  html = inserer(html, '</head>', `${[...balises, ...prechargements].join('\n    ')}\n  </head>`)
  html = inserer(html, '<div id="root"></div>', `<div id="root">${contenu}</div>`)
  return inserer(html, '</body>', donnees(instantane))
}

/** Coquille sans contenu : panier, suivi de commande et lettre, rendus par le navigateur. */
export function assemblerCoquille(gabarit: string, instantane: Instantane | null = null): string {
  const html = inserer(
    gabarit,
    '</head>',
    '<meta name="robots" content="noindex, follow" />\n  </head>',
  )
  return inserer(html, '</body>', donnees(instantane))
}
