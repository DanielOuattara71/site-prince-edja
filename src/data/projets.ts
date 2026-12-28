/**
 * Les projets de la page « Histoires » (CDC T-301 à T-304).
 *
 * Les projets réels (les six épisodes X'PLORE et Taste & Travel) sont lus dans les
 * données existantes. Les autres projets du CDC n'ont aucun contenu : ils sont posés
 * comme squelettes au statut « en préparation », jamais remplis de plausible.
 */

import type { ImagePublique } from '@/types'

export type StatutProjet = 'disponible' | 'en production' | 'en préparation'

export interface Projet {
  slug: string
  titre: string
  /** Court texte de présentation. */
  accroche: string
  format: 'Documentaire' | 'Série' | 'Émission' | 'Archive'
  annee: string
  pays: string[]
  statut: StatutProjet
  theme: string[]
  image: string
  /** Catégorie (nom), parmi celles de l'admin, famille `projet` (src/data/categories.ts). */
  categorie: string
  /** Template de la page (docs/PROPOSITION-TEMPLATES-PROJETS.md) : film, programme ou bibliotheque. */
  template: 'film' | 'programme' | 'bibliotheque'
  /** 1.15.0 § 32.5 : textes du héros, lus sur la fiche projet en mode API. */
  citation?: string
  /** Saison d'une série, telle qu'écrite dans l'admin ; vide sinon. */
  saison?: string
  bandeau?: string
  /** Présentation mise en forme, avec ses photos, et textes complémentaires de la fiche. */
  contenu?: unknown
  mediasCorps?: Record<string, ImagePublique>
  programme?: string
  festivals?: string
  /** Blocs facultatifs masqués depuis l'admin : `synopsis`, `festivals`, `partenaires`. */
  blocsMasques?: string[]
  /** Traduction anglaise (si chargée), repli FR si `null`. */
  titreEn?: string | null
  accrocheEn?: string | null
  /** Projet sans contenu : les cases vides s'affichent comme telles. */
  aFournir: boolean
  /**
   * Page réelle du projet, quand elle n'est pas une fiche d'épisode. Sans elle, la
   * carte pointe vers `/xplore/<slug>`, qui n'existe que pour les six épisodes.
   */
  route?: string
}

export const PROJETS: Projet[] = [
  {
    slug: 'xplore-cote-divoire',
    categorie: 'Film',
    template: 'film',
    titre: 'X’PLORE Côte d’Ivoire',
    accroche:
      'Six routes, six histoires : la série documentaire qui arpente la Côte d’Ivoire à hauteur d’homme.',
    format: 'Série',
    annee: '',
    pays: ['Côte d’Ivoire'],
    statut: 'disponible',
    theme: ['Nature', 'Mémoire'],
    image: '',
    aFournir: false,
    route: '/xplore',
  },
  {
    slug: 'taste-and-travel',
    categorie: 'Tourisme',
    template: 'programme',
    titre: 'Taste & Travel',
    accroche: 'Émission gastronomique et culturelle : la table comme premier poste frontière.',
    format: 'Émission',
    annee: '',
    pays: ['Côte d’Ivoire'],
    statut: 'disponible',
    theme: ['Gastronomie', 'Culture'],
    image: '',
    aFournir: false,
    route: '/taste-and-travel',
  },
  {
    slug: 'chant-des-cotes',
    categorie: 'Film',
    template: 'film',
    titre: 'Chant des Côtes',
    accroche: 'Un documentaire en préparation.',
    format: 'Documentaire',
    annee: '',
    pays: [],
    statut: 'en préparation',
    theme: [],
    image: '',
    aFournir: true,
  },
  {
    slug: 'nuances-du-zaouli',
    categorie: 'Film',
    template: 'film',
    titre: 'Les Nuances du Zaouli',
    accroche: 'Un documentaire en préparation.',
    format: 'Documentaire',
    annee: '',
    pays: [],
    statut: 'en préparation',
    theme: [],
    image: '',
    aFournir: true,
  },
  {
    slug: 'route-du-masa',
    categorie: 'Film',
    template: 'film',
    titre: 'Sur la Route du MASA',
    accroche: 'Un documentaire en préparation.',
    format: 'Documentaire',
    annee: '',
    pays: [],
    statut: 'en préparation',
    theme: [],
    image: '',
    aFournir: true,
  },
  {
    slug: 'archive-dafrique',
    categorie: 'Patrimoine',
    template: 'bibliotheque',
    titre: 'Archive d’Afrique',
    accroche:
      'Bibliothèque de mémoires : personnages, événements, traditions, objets et récits oraux.',
    format: 'Archive',
    annee: '',
    pays: [],
    statut: 'en préparation',
    theme: ['Mémoire', 'Patrimoine'],
    image: '',
    aFournir: true,
  },
]

/** Les sept filtres du CDC. */
export const FILTRES_PROJETS = [
  'Documentaires',
  'Séries',
  'Histoire',
  'Patrimoine',
  'Tourisme',
  'En production',
  'Archives',
] as const
