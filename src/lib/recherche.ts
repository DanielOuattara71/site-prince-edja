import { ARTICLES } from '@/acces/journal'
import { cultureBijou, histoireBijou, nomBijou } from '@/acces/boutique'
import type { Langue } from '@/i18n/dictionnaire'
import { BIJOUX } from '@/acces/boutique'
import { EPISODES, TRAVEL_CITIES } from '@/acces/projets'
import { libelleTag } from '@/acces/tags'
import type { Bijou, FormatContenu } from '@/types'

/**
 * Index de recherche maison, sans dépendance.
 *
 * Le corpus est minuscule (26 entrées) : une bibliothèque de recherche serait plus
 * lourde que les données qu'elle indexe. Le découplage est fait autrement : `INDEX`
 * est une valeur exportée et `rechercher` la reçoit en paramètre. Le jour d'un
 * backend, il suffit de remplacer l'index source ; la politique de score, le
 * groupement et l'affichage restent identiques.
 */

export type TypeResultat = FormatContenu

export interface Resultat {
  id: string
  type: TypeResultat
  titre: string
  resume: string
  to: string
  image?: string
  /** Termes indexés : titre, tags, culture. Sert au score, pas à l'affichage. */
  termes: string[]
  /** Marque les articles non publiés, pour ne pas promettre une lecture impossible. */
  aVenir?: boolean
}

export interface GroupeResultats {
  type: TypeResultat
  resultats: Resultat[]
}

const TERMES_EPISODE = (ep: (typeof EPISODES)[number]) => [
  ep.titre,
  ep.lieu,
  ...(ep.tags.ville ?? []).flatMap((code) => [code, libelleTag(code)]),
  ...(ep.tags.pays ?? []).flatMap((code) => [code, libelleTag(code)]),
  ...(ep.tags.theme ?? []).flatMap((code) => [code, libelleTag(code)]),
  'xplore',
  'film',
]

const TERMES_VILLE = (v: (typeof TRAVEL_CITIES)[number]) => [
  v.nom,
  ...(v.tags.pays ?? []).flatMap((code) => [code, libelleTag(code)]),
  'taste & travel',
  'voyage',
  'destination',
]

const TERMES_OBJET = (b: (typeof BIJOUX)[number], langue: Langue) => [
  nomBijou(b, langue),
  cultureBijou(b, langue),
  histoireBijou(b, langue),
  'tribe',
  'bijou',
  'objet',
]

const TERMES_ARTICLE = (a: (typeof ARTICLES)[number]) => [
  a.titre,
  a.categorie,
  a.extrait,
  'journal',
  'article',
]

export function construireIndex(bijoux: Bijou[], langue: Langue): Resultat[] {
  return [
  ...EPISODES.map<Resultat>((ep) => ({
    id: `film-${ep.slug}`,
    type: 'film',
    titre: ep.titre,
    resume: ep.pitch,
    to: `/xplore/${ep.slug}`,
    image: ep.image,
    termes: TERMES_EPISODE(ep),
  })),
  ...TRAVEL_CITIES.map<Resultat>((v) => ({
    id: `destination-${v.nom}`,
    type: 'destination',
    titre: v.nom,
    resume: v.intention,
    to: '/taste-and-travel',
    termes: TERMES_VILLE(v),
  })),
    ...bijoux.map<Resultat>((b) => ({
      id: `objet-${b.slug}`,
      type: 'objet',
      titre: nomBijou(b, langue),
      resume: histoireBijou(b, langue),
      to: `/boutique/${b.slug}`,
      image: b.image,
      termes: TERMES_OBJET(b, langue),
    })),
  ...ARTICLES.map<Resultat>((a) => ({
    id: `article-${a.slug}`,
    type: 'article',
    titre: a.titre,
    resume: a.extrait,
    to: `/journal/${a.slug}`,
    image: a.image,
    termes: TERMES_ARTICLE(a),
      aVenir: a.statut !== 'publié',
    })),
  ]
}

export const INDEX: Resultat[] = construireIndex(BIJOUX, 'fr')

/** Minuscules sans accents : « bénin » doit se trouver en tapant « benin ». */
function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s&']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Score d'une entrée pour une requête donnée. 0 = écarté. */
interface IndexNormalise {
  titres: Map<string, string>
  resumes: Map<string, string>
  termes: Map<string, string[]>
}

function normaliserIndex(index: Resultat[]): IndexNormalise {
  const titres = new Map<string, string>()
  const resumes = new Map<string, string>()
  const termes = new Map<string, string[]>()
  for (const r of index) {
    titres.set(r.id, normaliser(r.titre))
    resumes.set(r.id, normaliser(r.resume))
    termes.set(r.id, r.termes.map(normaliser))
  }
  return { titres, resumes, termes }
}

function scorer(resultat: Resultat, mots: string[], cartes: IndexNormalise): number {
  const titre = cartes.titres.get(resultat.id) ?? ''
  const resume = cartes.resumes.get(resultat.id) ?? ''
  const termes = cartes.termes.get(resultat.id) ?? []
  const blocTermes = termes.join(' ')

  let score = 0
  for (const mot of mots) {
    if (titre.startsWith(mot)) score += 60
    else if (titre.includes(mot)) score += 40
    if (blocTermes.includes(mot)) score += 20
    if (resume.includes(mot)) score += 8
  }
  return score
}

/**
 * Recherche groupée par type.
 *
 * L'ordre des groupes suit l'ordre des types, pas la pertinence : le visiteur repère
 * d'abord la catégorie (« Films »), puis lit. Un tri global mélangerait les genres et
 * obligerait à relire chaque ligne pour savoir ce qu'elle est.
 */
export function rechercher(requete: string, index: Resultat[] = INDEX): GroupeResultats[] {
  const mots = normaliser(requete).split(' ').filter(Boolean)
  if (mots.length === 0) return []

  const cartes = normaliserIndex(index)
  const scores = new Map<Resultat, number>()
  for (const resultat of index) {
    const score = scorer(resultat, mots, cartes)
    if (score > 0) scores.set(resultat, score)
  }

  const types: TypeResultat[] = ['film', 'destination', 'objet', 'article']
  return types
    .map((type) => ({
      type,
      resultats: index
        .filter((r) => r.type === type && scores.has(r))
        .sort((a, b) => (scores.get(b) ?? 0) - (scores.get(a) ?? 0)),
    }))
    .filter((groupe) => groupe.resultats.length > 0)
}

/** Version aplatie, pour la navigation clavier (flèches / Entrée). */
export function aplati(groupes: GroupeResultats[]): Resultat[] {
  return groupes.flatMap((groupe) => groupe.resultats)
}
