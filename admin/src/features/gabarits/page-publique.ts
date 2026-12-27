/** Page du site où un contenu publié se voit. Sans fiche propre : la page qui l'affiche. */
const FICHES: Record<string, string> = {
  articles: '/journal/',
  bijoux: '/boutique/',
  livres: '/boutique/',
  episodes: '/xplore/',
  projets: '/projets/',
  destinations: '/destinations/',
}
const PAGES: Record<string, string> = {
  presse: '/presse',
  distinctions: '/a-propos',
  jalons: '/a-propos',
  villes: '/taste-and-travel',
  archive: '/archive-afrique',
  offres: '/contact',
}

export function pagePublique(ressource: string, contenu: unknown): string {
  const lu = contenu as {
    cle?: string
    slug?: string | null
    traductions?: { fr?: { slug?: string | null } | null }
  } | null
  if (ressource === 'pages-legales' && lu?.cle) return `/${lu.cle}`
  const slug = lu?.traductions?.fr?.slug ?? lu?.slug
  const fiche = FICHES[ressource]
  return fiche && slug ? `${fiche}${slug}` : (PAGES[ressource] ?? '/')
}
