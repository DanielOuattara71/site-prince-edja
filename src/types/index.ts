export interface SiteInfo {
  name: string
  role: string
  /** Signature du hero, imposée par le CDC. */
  signature: string
  /** Phrase manifeste du hero, imposée par le CDC. */
  manifeste: string
  tagline: string[]
  devise: string
  mission: string
  bio: string[]
  email: string
  linkedin: string
  linkedinLabel: string
  localisation: string
  heroImage: string
  /** Dérivés du hero : deux largeurs pour ne pas servir 1672 px à un téléphone. */
  heroSrcSet?: string
  heroSizes?: string
  stats: Stat[]
}

export interface Stat {
  value: number | null
  suffix?: string
  label: string
  /** Date de validation du chiffre. Absente = donnée non confirmée. */
  date?: string
}

export interface NavItem {
  label: string
  to: string
}

/** Format d'un contenu indexé. Sert à grouper la recherche et à filtrer. */
export type FormatContenu = 'film' | 'destination' | 'objet' | 'article'

/** Projet de rattachement. `TRIBE` = la collection d'objets, `JOURNAL` = les articles. */
export type ProjetContenu = 'XPLORE' | 'TASTE_TRAVEL' | 'TRIBE' | 'JOURNAL'

/**
 * Vocabulaire commun de classification.
 *
 * `pays`, `ville`, `theme` et `annee` sont **optionnels et vides par défaut** : une
 * valeur incertaine se laisse vide. Une provenance inventée sur une fiche publiée
 * engage la maison. On ne comble pas un champ de crédibilité avec du plausible.
 */
export interface Tags {
  pays?: string[]
  ville?: string[]
  theme?: string[]
  annee?: string
  format: FormatContenu
  projet: ProjetContenu
}

export interface Univers {
  numero: string
  nom: string
  pitch: string
  nomEn?: string | null
  pitchEn?: string | null
  /** Absent quand la maison n’a pas choisi de page. */
  to?: string
}

export interface ImagePublique {
  url: string
  alt: string
  largeur: number | null
  hauteur: number | null
  declinaisons: { largeur: number; url: string }[]
}
export type CleTexteEpisode =
  | 'synopsisLong'
  | 'noteIntention'
  | 'personnages'
  | 'makingOf'
  | 'presse'
  | 'credits'

export interface Episode {
  slug: string
  numero: string
  titre: string
  lieu: string
  pitch: string
  /** Traductions anglaises chargées depuis l'API ; repli FR si `null`. */
  titreEn?: string | null
  pitchEn?: string | null
  image: string
  guide?: string
  /** Projet propriétaire de l'épisode (contrat 1.6.0 § 23.3) ; null tant que non lié. */
  projetId?: string | null
  /** Illustrations complémentaires, ordonnées (contrat 1.6.0 § 23.2). */
  illustrations?: ImagePublique[]
  /** Textes longs de la fiche, saisis dans l'admin ; seuls les blocs remplis arrivent ici. */
  textes?: { cle: CleTexteEpisode; texte: string }[]
  /** Lien de la bande-annonce et durée en minutes. */
  bandeAnnonce?: string
  duree?: number
  tags: Tags
}

export interface TravelCity {
  nom: string
  intention: string
  intentionEn?: string | null
  image: string
  tags: Tags
}

export interface Bijou {
  slug: string
  numero: string
  culture: string
  nom: string
  histoire: string
  /** Traductions anglaises chargées depuis l'API ; repli FR si `null`. */
  nomEn?: string | null
  cultureEn?: string | null
  histoireEn?: string | null
  image: string
  tags: Tags
  /** Données commerciales. Toutes optionnelles : une pièce sans prix se demande. */
  commerce?: CommerceBijou
}

export interface VarianteBijou {
  id: string
  libelle: string | null
  matiere: string | null
  taille: string | null
  /** FCFA ; `null` = sur demande. */
  prix: number | null
  ancienPrix: number | null
  disponible: boolean
}

/**
 * Données commerciales d'une pièce.
 *
 * Tout est optionnel et vide par défaut : le CDC interdit d'inventer un prix, une
 * matière ou un créateur. `prixConfirme` reste faux tant qu'un montant n'est pas
 * validé, et la fiche affiche alors « sur demande » plutôt qu'un chiffre.
 */
export interface CommerceBijou {
  reference: string
  /** Montant en FCFA. `null` = sur demande. */
  prix: number | null
  /** Prix d'avant, quand la pièce est soldée. */
  ancienPrix?: number | null
  prixConfirme: boolean
  /** UUID des variantes publiées de la pièce (public depuis le contrat 1.10.0), dans l'ordre
   *  de la fiche. Vide pour les données de départ locales (aucun identifiant API). */
  varianteIds: string[]
  /** Tailles ou matières au choix, chacune avec son prix. Vide : rien à choisir. */
  variantes: VarianteBijou[]
  matieres: string[]
  tailles: string[]
  edition: { numero: number; total: number } | null
  atelier: string | null
  village: string | null
  /** En grammes. */
  poids: number | null
  /** Ce qui n'existe que pour un livre (contrat 1.29.0 § 48). */
  livre?: {
    auteur: string | null
    editeur: string | null
    isbn: string | null
    annee: number | null
    pages: number | null
  }
  /** Visuels supplémentaires. Les photos réelles sont à fournir. */
  galerie: string[]
  disponible: boolean
  createur: { nom: string; pays: string | null; ville: string | null; bio: string } | null
  /** Univers marchand de la pièce (les huit catégories du CDC). `culture` désigne
   *  l'origine du symbole, pas la famille de produits : les confondre rendait le
   *  filtre « Catégorie » incapable de rien retourner. */
  categorie: string
}

export type ArticleStatut = 'publié' | 'à venir'

export interface Article {
  slug: string
  categorie: string
  titre: string
  extrait: string
  statut: ArticleStatut
  image: string
  date?: string
  /** Temps de lecture en minutes. Absent tant que le corps de l'article n'existe pas. */
  lecture?: number
  /** URL directe du PDF joint, si l'article en porte un (contrat 1.12.0 § 29.3). */
  pdf?: string
  /** Corps riche (Tiptap) tel que renvoyé par l'API publique ; absent en mode démonstration. */
  corps?: unknown
  /** Photos citées dans le corps, par identifiant de média (§ 18.1). */
  mediasCorps?: Record<string, ImagePublique>
  /** Traduction anglaise (si chargée), repli FR si `null`. */
  titreEn?: string | null
  extraitEn?: string | null
  tags: Tags
}

export interface PressItem {
  source: string
  date: string
  titre: string
  resume: string
  titreEn?: string | null
  resumeEn?: string | null
  url: string
  /** Phrase et logo du média, montrés quand la parution est à la une. */
  citation?: string
  avatar?: string
  /** Mis en avant en tête de la page Presse, depuis l'admin. */
  aLaUne?: boolean
}

export interface Milestone {
  periode: string
  titre: string
  description: string
  titreEn?: string | null
  descriptionEn?: string | null
}

export interface Distinction {
  id: string
  annee: string
  titre: string
  titreEn?: string | null
  delivreePar?: string
  description: string
  descriptionEn?: string | null
  image: string
  url?: string
}

export interface ContactMotif {
  numero: string
  titre: string
  description: string
  titreEn?: string | null
  descriptionEn?: string | null
}

export interface GalleryItem {
  src: string
  alt: string
  /** Absent quand la photo ne mène nulle part : elle s’affiche alors sans lien. */
  to?: string
  ratio: string
  speed: number
  /** Nom du lieu ou du sujet, lu sous la photo. */
  titre?: string
  label?: string
  external?: boolean
  srcSet?: string
}

/**
 * Image de la galerie éditoriale de la boutique.
 *
 * Elle est volontairement indépendante de `Bijou` : `src` n'est pas le visuel
 * d'une pièce, et aucun `slug` ne la rattache à une fiche. Une image de galerie
 * peut donc changer sans toucher au catalogue, et inversement.
 */
export interface GalerieImage {
  src: string
  alt: string
  /** Titre court affiché au survol et dans la visionneuse. */
  titre: string
  /** Précision éditoriale, optionnelle. */
  legende?: string
}
