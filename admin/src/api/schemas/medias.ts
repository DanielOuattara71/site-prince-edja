import { z } from 'zod'
import {
  compteResumeSchema,
  horodatageSchema,
  idSchema,
  traductionsEcriture,
  traductionsLecture,
  versionSchema,
} from '@/api/schemas/communs'

/** Médias (`docs/CONTRAT-API.md` § 11). */

/** Types acceptés, contrôlés pour de bon par le serveur sur le contenu du fichier (§ 11.2). */
export const TYPES_MEDIA_ACCEPTES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
  'video/mp4',
  'video/quicktime',
  'video/webm',
] as const
/** Limites par défaut du serveur : une aide à la saisie, le refus du serveur fait foi (D-20). */
export const POIDS_MAX_IMAGE = 10 * 1024 * 1024
export const POIDS_MAX_PDF = 25 * 1024 * 1024
export const POIDS_MAX_VIDEO = 30 * 1024 * 1024

export const poidsMax = (type: string) =>
  type === 'application/pdf'
    ? POIDS_MAX_PDF
    : type.startsWith('video/')
      ? POIDS_MAX_VIDEO
      : POIDS_MAX_IMAGE

/** Refus évident, dit avant l'envoi. Un type inconnu du navigateur (« ») part au serveur, qui juge. */
export function refusFichier(fichier: { type: string; size: number }): string | null {
  if (fichier.type && !(TYPES_MEDIA_ACCEPTES as readonly string[]).includes(fichier.type))
    return 'Ce type de fichier n’est pas accepté. Formats possibles : JPEG, PNG, WebP, AVIF, GIF, SVG, PDF, MP4, MOV, WebM.'
  const mo = (octets: number) => Math.ceil(octets / 1024 / 1024)
  const limite = poidsMax(fichier.type)
  return fichier.size > limite
    ? `Ce fichier est trop lourd : ${mo(fichier.size)} Mo pour ${mo(limite)} Mo permis.`
    : null
}

/** Dossiers de rangement (contrat 1.26.0 § 44). */
export const DOSSIERS = ['produits', 'articles', 'accueil', 'documents', 'medias'] as const
export type Dossier = (typeof DOSSIERS)[number]

const cadrageSchema = z.object({
  x: z.number().int().min(0).max(100),
  y: z.number().int().min(0).max(100),
})

const traductionMediaLecture = z.object({ texteAlt: z.string(), legende: z.string().nullable() })

export const mediaSchema = z.object({
  id: idSchema,
  url: z.string().min(1),
  /** Fichier vidéo ; `url` est alors son image d'attente (1.26.0 § 44). */
  video: z.string().nullable().default(null),
  cadrage: cadrageSchema.default({ x: 50, y: 50 }),
  mime: z.string(),
  largeur: z.number().int().positive().nullable(),
  hauteur: z.number().int().positive().nullable(),
  poids: z.number().int().positive(),
  credit: z.string().nullable(),
  decoratif: z.boolean(),
  emplacement: z.string().nullable(),
  createurId: idSchema,
  usages: z.number().int().min(0),
  declinaisons: z.array(z.object({ largeur: z.number().int().positive(), url: z.string() })),
  traductions: traductionsLecture(traductionMediaLecture),
  champsAFournir: z.array(z.string()),
  creeLe: horodatageSchema,
  creePar: compteResumeSchema.nullable(),
  version: versionSchema,
})
export type Media = z.infer<typeof mediaSchema>

export const traductionMediaEcriture = z.strictObject({
  texteAlt: z.string().max(300),
  legende: z.string().max(500).nullable().optional(),
})

export const modificationMediaSchema = z.strictObject({
  traductions: traductionsEcriture(traductionMediaEcriture).optional(),
  credit: z.string().max(200).nullable().optional(),
  decoratif: z.boolean().optional(),
  emplacement: z.string().max(120).nullable().optional(),
  createurId: idSchema.optional(),
  cadrage: cadrageSchema.optional(),
  version: versionSchema,
})
export type ModificationMedia = z.infer<typeof modificationMediaSchema>

/** Champs facultatifs envoyés avec le fichier (§ 11.2). */
export const envoiMediaSchema = z.strictObject({
  texteAltFr: z.string().max(300).optional(),
  texteAltEn: z.string().max(300).optional(),
  credit: z.string().max(200).optional(),
  decoratif: z.boolean().optional(),
  /** Facultatif à l'envoi (contrat 1.21.0 § 38) — absent ou vide = « emplacement non précisé ». */
  emplacement: z.string().trim().max(120).nullable().optional(),
  createurId: idSchema.optional(),
  dossier: z.enum(DOSSIERS).optional(),
})
export type EnvoiMedia = z.infer<typeof envoiMediaSchema>
