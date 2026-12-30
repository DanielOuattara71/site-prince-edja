/**
 * Adaptateurs « forme publique de l'API → forme du site » (PLAN-DE-LANCEMENT S2 ; contrat 1.5.0
 * § 18.1). Fonctions pures, testées par `adaptateurs.test.ts` : la couche d'accès les applique aux
 * JSON chargés à la construction, les pages ne voient jamais la forme de l'API.
 *
 * Règle du projet : un champ que l'API ne fournit pas reste **vide**, jamais comblé de plausible.
 * Les étiquettes (`pays`, `theme`) n'arrivent qu'en identifiants (`tagIds`) : elles restent vides
 * tant que le contrat ne les résout pas (docs/QUESTIONS.md).
 */
import { estMediaProvisoire, imageDuFilm, imageDuSujet, TUILE_BOUTIQUE, visuelAVenir } from './photos-provisoires'
import { espacesFrancaises } from '@/lib/typographie'
import type { CategorieSite, FamilleCategorie } from '@/data/categories'
import type { Partenaire } from '@/data/collaborations'
import type { Destination } from '@/data/destinations'
import type { Offre } from '@/data/offres'
import type { Projet, StatutProjet } from '@/data/projets'
import type { PageLegale } from '@/data/navigation'
import type { Fiabilite, EntreeArchive } from '@/data/archive'
import type {
  Article,
  Bijou, VarianteBijou,
  CleTexteEpisode,
  Distinction,
  Episode,
  GalleryItem,
  Milestone,
  PressItem,
  TravelCity,
  Univers,
} from '@/types'

// --- Formes publiques (§ 18.1) : seulement ce que le site lit ---

export interface ImagePublique {
  url: string
  alt: string
  largeur: number | null
  hauteur: number | null
  /** Vidéo dont `url` est l'image d'attente, et point de cadrage (contrat 1.26.0 § 44). */
  video?: string | null
  cadrage?: { x: number; y: number }
  declinaisons: { largeur: number; url: string }[]
}

type Traduction = Record<string, unknown> | null | undefined

interface ContenuPublic {
  id: string
  /** Rang réglé dans l'admin, pour les listes qui se réordonnent. */
  ordre?: number | null
  slug?: string | null
  titre?: string
  traduction?: Traduction
  image?: ImagePublique | null
  /** Photos citées dans un corps riche, par identifiant de média (§ 18.1). */
  mediasCorps?: Record<string, ImagePublique>
}

export interface ArticlePublic extends ContenuPublic {
  slug: string
  titre: string
  extrait?: string | null
  categorie?: string | null
  dureeLecture?: number | null
  publieLe?: string | null
  /** PDF joint à l'article (contrat 1.12.0 § 29.3), si présent. */
  pdf?: ImagePublique | null
}

export interface EpisodePublic extends ContenuPublic {
  numero: string
  guide?: ImagePublique | null
  projetSlug?: string | null
  /** Cible de liaison vers le projet (contrat 1.6.0 § 23.3). */
  projetId?: string | null
  /** Illustrations complémentaires, ordonnées (contrat 1.6.0 § 23.2). */
  illustrations?: ImagePublique[]
  trailerUrl?: string | null
  dureeMinutes?: number | null
}

export type CibleInterne =
  | { type: 'page'; cle: string }
  | { type: 'page-legale'; cle: string }
  | { type: 'ancre'; cle: string; ancre: string }
  | { type: 'contenu'; ressource: string; id: string }

export interface ProjetPublic extends ContenuPublic {
  format: Projet['format']
  avancement: 'disponible' | 'en_production' | 'en_preparation'
  annee?: string | null
  cible?: CibleInterne | null
  template?: Projet['template'] | null
  categorie?: { slug: string; nom: string } | null
  /** 1.15.0 § 32.5 : le héros de la page publique lit ces champs du projet, pas un texte figé. */
  citation?: string | null
  saison?: string | null
  bandeau?: ImagePublique | null
  blocsMasques?: string[]
}

export interface DestinationPublique extends ContenuPublic {
  image?: ImagePublique | null
  latitude?: number | null
  longitude?: number | null
  episodeId?: string | null
  guide?: ImagePublique | null
}

export interface PressePublique extends ContenuPublic {
  source: string
  datePublication?: string | null
  lien?: string | null
  avatar?: ImagePublique | null
  aLaUne?: boolean
}

export interface DistinctionPublique extends ContenuPublic {
  annee?: string | null
  organisme?: string | null
  lien?: string | null
}

export interface JalonPublic extends ContenuPublic {
  periode: string
}

export interface PartenairePublic extends ContenuPublic {
  lien?: string | null
  logo?: ImagePublique | null
}

export type OffrePublique = ContenuPublic

export interface ProduitPublic {
  type: 'bijou' | 'livre'
  slug: string
  nom: string
  reference: string
  image: ImagePublique | null
  categorie: { slug: string; nom: string } | null
  /** UUID des variantes (contrat 1.10.0 § 27.1) — exposés pour `POST /demandes`. */
  varianteIds: string[]
  prixAffiche: number | null
  prixConfirme: boolean
  ancienPrix: number | null
  disponible: boolean
  histoire?: string | null
  culture?: string | null
  galerie?: ImagePublique[]
  variantes?: VarianteBijou[]
  // Contrat 1.29.0 § 48 : `null` quand l'équipe n'a rien saisi.
  atelier?: string | null
  village?: string | null
  poids?: number | null
  edition?: { numero: number; total: number } | null
  auteur?: string | null
  editeur?: string | null
  isbn?: string | null
  anneePublication?: number | null
  nombrePages?: number | null
  createur?: {
    nom: string
    pays: string | null
    ville: string | null
    bio: string | null
  } | null
}

export interface CategoriePublique {
  slug: string
  nom: string
  compte: number
}

// --- Outils ---

/** Texte d'un champ traduit, sinon chaîne vide. */
function texte(traduction: Traduction, cle: string): string {
  const valeur = traduction?.[cle]
  return typeof valeur === 'string' ? espacesFrancaises(valeur) : ''
}

const url = (image: ImagePublique | null | undefined) => image?.url ?? ''

/** Titre d'un contenu : celui de la liste, sinon celui de la traduction. */
const titreDe = (c: ContenuPublic, cle = 'titre') =>
  c.titre ? espacesFrancaises(c.titre) : texte(c.traduction, cle)
const slugDe = (c: ContenuPublic) => c.slug || texte(c.traduction, 'slug')

const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
]

/** Date partielle du contrat (`AAAA`, `AAAA-MM`, `AAAA-MM-JJ`) → « 2024 », « mars 2025 », « 01 août 2025 ». */
export function datePartielle(valeur: string | null | undefined): string {
  if (!valeur) return ''
  const [annee, mois, jour] = valeur.split('-')
  const nomMois = mois ? MOIS[Number(mois) - 1] : undefined
  if (!nomMois) return annee ?? ''
  return jour ? `${jour} ${nomMois} ${annee}` : `${nomMois} ${annee}`
}

// --- Liens internes ---

/** Chemin du site d'un contenu liable, par ressource (contrat § 6). */
export type CheminsContenus = Partial<Record<string, Map<string, string>>>

/**
 * `CibleInterne` → chemin du site (même table que l'admin et le back end) : `accueil` est la
 * racine, une page porte sa clé, une ancre s'ajoute après `#`. Un contenu se résout par
 * `chemins` ; introuvable, la cible n'est pas un lien.
 */
export function cheminDeCible(
  cible: CibleInterne | null | undefined,
  chemins: CheminsContenus = {},
): string | undefined {
  if (!cible) return undefined
  const page = (cle: string) => (cle === 'accueil' ? '/' : `/${cle}`)
  switch (cible.type) {
    case 'page':
    case 'page-legale':
      return page(cible.cle)
    case 'ancre':
      return `${page(cible.cle)}#${cible.ancre}`
    case 'contenu':
      return chemins[cible.ressource]?.get(cible.id)
  }
}

// --- Adaptateurs ---

export function versArticle(a: ArticlePublic): Article {
  return {
    slug: a.slug,
    categorie: a.categorie ?? '',
    titre: a.titre,
    extrait: a.extrait ?? '',
    statut: 'publié',
    image: url(a.image),
    date: a.publieLe ? a.publieLe.slice(0, 10) : undefined,
    lecture: a.dureeLecture ?? undefined,
    pdf: a.pdf?.url,
    // Le corps vient de la traduction publique (§ 18.1) ; vide en données de départ.
    corps: a.traduction?.['corps'] ?? undefined,
    mediasCorps: a.mediasCorps,
    tags: { format: 'article', projet: 'JOURNAL' },
  }
}

/** Un corps riche dit quelque chose s'il porte au moins un texte ou une photo. */
function corpsRempli(noeud: unknown): boolean {
  if (!noeud || typeof noeud !== 'object') return false
  const { type, text, content } = noeud as { type?: string; text?: string; content?: unknown[] }
  return type === 'image' || Boolean(text?.trim()) || (content ?? []).some(corpsRempli)
}

const TEXTES_EPISODE: CleTexteEpisode[] = [
  'synopsisLong',
  'noteIntention',
  'personnages',
  'makingOf',
  'presse',
  'credits',
]

export function versEpisode(e: EpisodePublic): Episode {
  return {
    slug: slugDe(e),
    numero: e.numero,
    titre: titreDe(e),
    lieu: texte(e.traduction, 'lieu'),
    pitch: texte(e.traduction, 'pitch'),
    image: imageDuFilm(url(e.image)),
    guide: e.guide?.url,
    projetId: e.projetId ?? null,
    illustrations: e.illustrations ?? [],
    textes: TEXTES_EPISODE.flatMap((cle) => {
      const contenu = texte(e.traduction, cle).trim()
      return contenu ? [{ cle, texte: contenu }] : []
    }),
    bandeAnnonce: e.trailerUrl ?? undefined,
    duree: e.dureeMinutes ?? undefined,
    // Les épisodes du site sont ceux de X'PLORE (/xplore/:slug).
    tags: { format: 'film', projet: 'XPLORE' },
  }
}

const STATUTS: Record<ProjetPublic['avancement'], StatutProjet> = {
  disponible: 'disponible',
  en_production: 'en production',
  en_preparation: 'en préparation',
}

/** Page du site de chaque template, quand l'admin n'a pas posé de lien (D-83). */
const PAGE_DU_TEMPLATE: Record<Projet['template'], string> = {
  film: '/xplore',
  programme: '/taste-and-travel',
  bibliotheque: '/archive-afrique',
}

/**
 * Note de travail encore présente dans l'admin sur trois projets. Texte validé par le client le
 * 27/12/2026 ; un texte modifié dans l'admin s'affiche tel quel.
 */
const sansNoteInterne = (accroche: string) =>
  accroche === 'Projet annoncé par le CDC.' ? 'Un documentaire en préparation.' : accroche

export function versProjet(
  p: ProjetPublic,
  chemins: CheminsContenus = {},
  options: { routeParDefaut?: string } = {},
): Projet {
  const template = p.template ?? 'film'
  return {
    slug: slugDe(p),
    titre: titreDe(p) || texte(p.traduction, 'titre'),
    accroche: sansNoteInterne(texte(p.traduction, 'accroche')),
    format: p.format,
    annee: p.annee ?? '',
    pays: [],
    statut: STATUTS[p.avancement],
    theme: [],
    image: imageDuSujet(url(p.image)),
    categorie: p.categorie?.nom ?? '',
    template,
    citation: texte(p.traduction, 'citation'),
    saison: p.saison?.trim() ?? '',
    bandeau: imageDuSujet(url(p.bandeau)),
    contenu: corpsRempli(p.traduction?.['contenu']) ? p.traduction?.['contenu'] : undefined,
    mediasCorps: p.mediasCorps,
    programme: texte(p.traduction, 'programme').trim(),
    festivals: texte(p.traduction, 'festivals').trim(),
    blocsMasques: p.blocsMasques ?? [],
    aFournir: false,
    route:
      cheminDeCible(p.cible, chemins) ??
      options.routeParDefaut ??
      PAGE_DU_TEMPLATE[template],
  }
}

/**
 * Destinations de la carte. Sans coordonnées, une étape n'a pas de place sur la carte : elle est
 * écartée plutôt que posée en (0, 0), au large du golfe de Guinée.
 */
export function versDestinations(
  destinations: DestinationPublique[],
  slugsEpisodes: Map<string, string>,
): Destination[] {
  return destinations.flatMap((d) =>
    typeof d.latitude === 'number' && typeof d.longitude === 'number'
      ? [
          {
            slug: slugDe(d),
            nom: titreDe(d, 'nom'),
            lat: d.latitude,
            lng: d.longitude,
            episodeSlug: d.episodeId ? slugsEpisodes.get(d.episodeId) : undefined,
            guide: d.guide?.url,
            image: imageDuSujet(url(d.image)) || undefined,
            texte: texte(d.traduction, 'texte').trim(),
          },
        ]
      : [],
  )
}

export function versPresse(p: PressePublique): PressItem {
  return {
    source: p.source,
    date: datePartielle(p.datePublication),
    titre: titreDe(p),
    resume: texte(p.traduction, 'resume'),
    url: p.lien ?? '',
    aLaUne: p.aLaUne ?? false,
    citation: texte(p.traduction, 'citation').trim(),
    avatar: url(p.avatar),
  }
}

export function versDistinction(d: DistinctionPublique): Distinction {
  return {
    id: d.id,
    annee: d.annee ?? '',
    titre: titreDe(d),
    delivreePar: d.organisme ?? undefined,
    description: texte(d.traduction, 'description'),
    image: imageDuSujet(url(d.image)),
    url: d.lien ?? undefined,
  }
}

export function versJalon(j: JalonPublic): Milestone {
  return {
    periode: j.periode,
    titre: titreDe(j),
    description: texte(j.traduction, 'description'),
  }
}

export function versPartenaire(p: PartenairePublic): Partenaire {
  return {
    nom: titreDe(p, 'nom'),
    ...(p.logo?.url ? { logo: p.logo.url } : {}),
    ...(p.lien ? { lien: p.lien } : {}),
  }
}

export function versOffre(o: OffrePublique): Offre {
  return { titre: titreDe(o), texte: texte(o.traduction, 'texte') }
}

export interface VillePublic extends ContenuPublic {
  image?: ImagePublique | null
}

/** Taste & Travel : les villes source du programme. Une ville n'a pas de slug. */
export function versVille(v: VillePublic): TravelCity {
  return {
    nom: titreDe(v, 'nom'),
    intention: texte(v.traduction, 'intention'),
    image: imageDuSujet(url(v.image)),
    tags: { format: 'destination', projet: 'TASTE_TRAVEL', pays: [], ville: [] },
  }
}

export interface ArchivePublique extends ContenuPublic {
  slug: string
  categorie: string
  fiabilite: 'documentee' | 'memoire_orale' | 'interpretation' | null
  epoque: string | null
  sources: {
    libelle: string
    url: string | null
    type: 'ecrite' | 'orale' | 'iconographique' | 'autre'
  }[]
}

const FIABILITE: Record<ArchivePublique['fiabilite'] & string, Fiabilite> = {
  documentee: 'documentee',
  memoire_orale: 'memoire orale',
  interpretation: 'interpretation',
}

/** Archive d'Afrique : un texte + au moins une source ; sans source, une entrée n'est pas publiable. */
export function versArchive(e: ArchivePublique): EntreeArchive {
  return {
    slug: slugDe(e),
    titre: titreDe(e),
    categorie: e.categorie,
    image: imageDuSujet(url(e.image)),
    texte: texte(e.traduction, 'texte'),
    sources: (e.sources ?? []).flatMap((s) => (s.libelle ? [s.libelle] : [])),
    fiabilite: e.fiabilite ? FIABILITE[e.fiabilite] : undefined,
    epoque: e.epoque ?? undefined,
    pays: [],
  }
}

export interface UniversPublic extends ContenuPublic {
  numero: string
  cible?: CibleInterne | null
}

/** Les six piliers de l'accueil, cliquables vers leur page. */
export function versUnivers(u: UniversPublic, chemins: CheminsContenus = {}): Univers {
  return {
    numero: u.numero,
    nom: titreDe(u, 'nom'),
    pitch: texte(u.traduction, 'pitch'),
    to: cheminDeCible(u.cible, chemins),
  }
}

export interface GaleriePublique extends ContenuPublic {
  emplacement: 'accueil' | 'boutique'
  cible?: CibleInterne | null
  lienExterne?: string | null
  ratio: GalleryItem['ratio']
  parallaxe?: number | null
}

/** Entrée de la galerie boutique (contrat 1.16.0 § 33), dans la forme du lookbook du site. */
export function versGalerieBoutique(g: GaleriePublique): {
  src: string
  alt: string
  titre: string
  legende?: string
} {
  const traduction = g.traduction
  return {
    src: url(g.image),
    alt: g.image?.alt ?? '',
    titre: texte(traduction, 'titre'),
    ...(texte(traduction, 'legende') ? { legende: texte(traduction, 'legende') } : {}),
  }
}

/**
 * Chemin rangé dans la légende par le premier import des contenus (30/11/2026), à la place du champ
 * « cible ». Seul un chemin du site, sans espace, est repris ; une vraie légende ne l'est jamais.
 */
const cheminImporte = (g: GaleriePublique): string | undefined =>
  /^\/[a-z0-9][a-z0-9/-]*$/.exec(texte(g.traduction, 'legende'))?.[0]

/** Galerie éditoriale de l'accueil (`GALLERY`) ou de la boutique (`GALERIE_SHOP`). */
export function versGalerie(g: GaleriePublique, chemins: CheminsContenus = {}): GalleryItem {
  return {
    ...(estMediaProvisoire(url(g.image))
      ? TUILE_BOUTIQUE
      : { src: url(g.image), alt: g.image?.alt ?? '' }),
    // Sans destination, pas de lien : une adresse vide menait à l'accueil.
    to: cheminDeCible(g.cible, chemins) ?? g.lienExterne ?? cheminImporte(g),
    ratio: g.ratio,
    speed: g.parallaxe ?? 0,
    titre: texte(g.traduction, 'titre') || undefined,
    label: texte(g.traduction, 'etiquette') || undefined,
    external: Boolean(g.lienExterne && !g.cible) || undefined,
  }
}

/** Pages légales : seules les vues publiques existent côté appelant ; le corps riche est consommé hors adaptateur. */
export interface PageLegalePublique extends ContenuPublic {
  cle: string
  traduction?: { titre?: unknown; resume?: unknown; corps?: unknown } | null
}

/** Pages légales : squelette complet ; `sections` est vide — le corps riche sert à l'admin, pas aux sections. */
export function versPageLegale(p: PageLegalePublique): PageLegale {
  const cle = p.cle
  return {
    chemin: `/${cle}` as PageLegale['chemin'],
    famille: 'Informations légales',
    titre: {
      fr: texte(p.traduction, 'titre') || cle,
      en: cle,
    },
    resume: {
      fr: texte(p.traduction, 'resume'),
      en: texte(p.traduction, 'resume'),
    },
    sections: [],
  }
}

export function versCategories(
  famille: FamilleCategorie,
  categories: CategoriePublique[],
): CategorieSite[] {
  // L'API ne renvoie que les catégories visibles et non vides (§ 18) : toutes s'affichent.
  return categories.map((c) => ({ famille, nom: c.nom, visible: true }))
}

const uniques = (valeurs: (string | null)[]) => [
  ...new Set(valeurs.filter((v): v is string => Boolean(v))),
]

/** Un produit d'Edja Shop (bijou ou livre) dans la forme `Bijou` que lisent fiche et catalogue. */
export function versProduit(p: ProduitPublic): Bijou {
  const variantes = p.variantes ?? []
  return {
    slug: p.slug,
    numero: p.reference,
    culture: p.culture ?? '',
    nom: espacesFrancaises(p.nom),
    histoire: espacesFrancaises(p.histoire ?? ''),
    image: estMediaProvisoire(url(p.image)) ? visuelAVenir(p.slug) : url(p.image),
    tags: { format: 'objet', projet: 'TRIBE' },
    commerce: {
      reference: p.reference,
      prix: p.prixConfirme ? p.prixAffiche : null,
      ancienPrix: p.prixConfirme ? p.ancienPrix : null,
      prixConfirme: p.prixConfirme,
      varianteIds: p.varianteIds ?? [],
      variantes,
      matieres: uniques(variantes.map((v) => v.matiere)),
      tailles: uniques(variantes.map((v) => v.taille)),
      edition: p.edition ?? null,
      atelier: p.atelier ?? null,
      village: p.village ?? null,
      poids: p.poids ?? null,
      ...(p.type === 'livre'
        ? {
            livre: {
              auteur: p.auteur ?? null,
              editeur: p.editeur ?? null,
              isbn: p.isbn ?? null,
              annee: p.anneePublication ?? null,
              pages: p.nombrePages ?? null,
            },
          }
        : {}),
      galerie: (p.galerie ?? []).map((g) => g.url),
      disponible: p.disponible,
      createur: p.createur
        ? {
            nom: p.createur.nom,
            pays: p.createur.pays,
            ville: p.createur.ville,
            bio: p.createur.bio ?? '',
          }
        : null,
      categorie: p.categorie?.nom ?? '',
    },
  }
}
