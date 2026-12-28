/**
 * Rendu des pages côté serveur : même arbre React que le navigateur, avec un routeur statique.
 *
 * Construit par `vite build --ssr` ; lu par `src/serveur/site.ts` (rendu à la demande, en ligne)
 * et par `scripts/prerender.mjs` (données de départ, sans API). La langue est toujours le
 * français : l'anglais est un choix du visiteur, appliqué par le navigateur.
 */
import { prerender } from 'react-dom/static'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { ARTICLES } from '@/acces/journal'
import { BIJOUX, LIVRES } from '@/acces/boutique'
import { DESTINATIONS, EPISODES, PROJETS } from '@/acces/projets'
import { SOURCE_API } from '@/acces/source'
import { PAGES_LEGALES } from '@/acces/site'
import App from '@/App'
import {
  balisesPreRendues,
  donneesStructureesRendues,
  preparerBalisesPreRendues,
  type BalisePreRendue,
} from '@/hooks/useSeo'

const PAGES_FIXES = [
  '/',
  '/a-propos',
  '/histoires',
  '/xplore',
  '/taste-and-travel',
  '/archive-afrique',
  '/boutique',
  '/journal',
  '/presse',
  '/contact',
]

export interface PageDuSite {
  chemin: string
  /** Même règle que le `useSeo` de la page (vérifié par `site.test.ts`). */
  indexable: boolean
}

/** Toutes les adresses qui existent, d'après les données courantes. Les autres répondent 404. */
export function pagesDuSite(): PageDuSite[] {
  const publiees = (prefixe: string, liste: { slug: string }[]) =>
    liste.map((o) => ({ chemin: `${prefixe}${o.slug}`, indexable: true }))
  return [
    ...PAGES_FIXES.map((chemin) => ({ chemin, indexable: true })),
    ...PAGES_LEGALES.map((p) => ({ chemin: p.chemin, indexable: Boolean(p.corps) })),
    ...publiees('/xplore/', EPISODES),
    ...ARTICLES.map((a) => ({ chemin: `/journal/${a.slug}`, indexable: a.statut === 'publié' })),
    // La carte mène à chaque étape. Sans film ni texte, sa page existe mais n'est pas indexée.
    ...DESTINATIONS.map((d) => ({
      chemin: `/destinations/${d.slug}`,
      indexable: Boolean(d.texte) || EPISODES.some((e) => e.slug === d.episodeSlug),
    })),
    ...publiees('/boutique/', [...BIJOUX, ...LIVRES]),
    // Les données de départ n'ont pas de page de projet (contrat 1.15.0 § 32.5).
    ...(SOURCE_API ? publiees('/projets/', PROJETS) : []),
  ]
}

export interface PageRendue extends BalisePreRendue {
  html: string
  donneesStructurees: Record<string, unknown>[]
}

/** Rend une adresse interne (`/contact`, `/boutique?page=2`) et ramasse ses balises. */
export async function rendreRoute(route: string, origine: string): Promise<PageRendue | null> {
  const location = `${import.meta.env.BASE_URL.replace(/\/+$/, '')}${route}`
  preparerBalisesPreRendues(location.split('?')[0] ?? location, origine)
  const { prelude } = await prerender(
    <FournisseurLangue>
      <App routeurStatique={location} />
    </FournisseurLangue>,
    // La page part d'un bloc : sans cela, React masque les gros morceaux et les révèle par un
    // script en ligne, que la politique de sécurité refuse.
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER },
  )
  const html = await new Response(prelude).text()
  const donneesStructurees = donneesStructureesRendues()
  const balise = balisesPreRendues().at(-1)
  return balise ? { ...balise, html, donneesStructurees } : null
}

export { creerServeurDuSite } from '@/serveur/site'
export { assemblerCoquille, assemblerPage } from '@/serveur/entete'
export { ORIGINE_SITE } from '@/lib/origine'
