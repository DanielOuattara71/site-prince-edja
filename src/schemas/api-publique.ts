/**
 * Formes publiques partagées entre le chargeur de build (`scripts/charger-donnees.core.ts`)
 * et le chargement API au moment de la visite (`src/api/donnees-runtime.ts`).
 * Contrat 1.21.0 § 18.1 : souples sur les champs propres, strictes sur l'essentiel.
 */
import { z } from 'zod'

export const imagePublique = z.object({
  url: z.string().min(1),
  alt: z.string(),
  largeur: z.number().nullable(),
  hauteur: z.number().nullable(),
  declinaisons: z.array(z.object({ largeur: z.number(), url: z.string() })),
})

/** Un contenu public générique : son identifiant, sa traduction dans la langue, aucun champ interne. */
export const contenuPublic = z.looseObject({
  id: z.string(),
  slug: z.string().nullable().optional(),
  traduction: z.record(z.string(), z.unknown()).nullable().optional(),
  image: imagePublique.nullable().optional(),
  statut: z.never().optional(),
  champsAFournir: z.never().optional(),
})

export const pageContenus = z.object({
  items: z.array(contenuPublic),
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
})

export const listeContenus = z.object({ items: z.array(contenuPublic) })

/** Emplacement photo fixe (§ 22.4). */
export const photoFixe = z.object({
  cle: z.string(),
  libelle: z.string(),
  formatConseille: z.string().nullable(),
  image: imagePublique.nullable(),
})

export const listePhotosFixes = z.object({ items: z.array(photoFixe) })


/** Page complète d'un projet (contrat 1.15.0 § 32.4), déjà assemblée par l'API. */
export const pageProjet = z.object({
  projet: contenuPublic,
  episodes: z.array(contenuPublic),
  destinations: z.array(contenuPublic),
  villes: z.array(contenuPublic),
  entrees: z.array(contenuPublic),
  partenaires: z.array(contenuPublic),
})

export const produit = z.looseObject({
  type: z.enum(['bijou', 'livre']),
  slug: z.string(),
  nom: z.string(),
  reference: z.string(),
  image: imagePublique.nullable(),
  categorie: z.object({ slug: z.string(), nom: z.string() }).nullable(),
  // Contrat 1.10.0 § 27.1 : obligatoire côté lecture publique — un build contre une API plus
  // ancienne s'arrête ici plutôt que de livrer un site incapable d'envoyer ses demandes.
  varianteIds: z.array(z.string()),
  prixAffiche: z.number().nullable(),
  prixConfirme: z.boolean(),
  ancienPrix: z.number().nullable(),
  disponible: z.boolean(),
})

export const pageProduits = z.object({
  items: z.array(produit),
  page: z.number(),
  totalPages: z.number(),
})

export const ficheProduit = produit.extend({
  // La fiche du contrat (§ 27.2) porte `variantes[].id`, pas `varianteIds` : elle ne fait
  // qu'habiller l'entrée de liste déjà collectée (`{...liste, ...fiche}`). Laisser passer
  // l'absence ici, stricte sur la liste (exigée par le contrat).
  varianteIds: z.array(z.string()).optional(),
  histoire: z.string().nullable(),
  culture: z.string().nullable(),
  galerie: z.array(imagePublique),
  variantes: z.array(
    z.object({
      id: z.string(),
      libelle: z.string().nullable(),
      matiere: z.string().nullable(),
      taille: z.string().nullable(),
      prix: z.number().nullable(),
      ancienPrix: z.number().nullable(),
      disponible: z.boolean(),
    }),
  ),
  createur: z
    .object({
      slug: z.string(),
      nom: z.string(),
      pays: z.string().nullable(),
      ville: z.string().nullable(),
      bio: z.string().nullable(),
    })
    .nullable(),
})

export type ProduitPublic = z.infer<typeof produit>
export type FicheProduitPublic = z.infer<typeof ficheProduit>
