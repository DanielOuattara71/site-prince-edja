/**
 * Photos fixes du site (contrat § 22.4) — lues dans l'instantané de l'API.
 * Tant qu'une photo n'est pas assignée dans le CMS (Médiathèque › Sur le site), l'emplacement
 * rend `null` : chaque consommateur retombe sur son actif historique. Aucune image n'est
 * inventée ; un emplacement non rempli laisse la page telle quelle.
 */
import { lireFamille, SOURCE_API, surDonnees } from './source'
import type { ImagePublique } from './adaptateurs'
import { srcsetCloudinary } from '@/lib/images'

export interface PhotoFixe {
  cle: string
  libelle: string
  formatConseille: string | null
  /** Résolution complète { url, alt, largeur, hauteur, declinaisons }, ou null si non assignée. */
  image: ImagePublique | null
}

let PHOTOS: ReadonlyMap<string, PhotoFixe> = new Map()
surDonnees(() => {
  if (SOURCE_API) PHOTOS = new Map(lireFamille<PhotoFixe[]>('photos-fixes').map((p) => [p.cle, p]))
})

/** La photo d'un emplacement, ou `null` si jamais assignée. */
export const photoFixe = (cle: string): ImagePublique | null => PHOTOS.get(cle)?.image ?? null

/** Attribut `srcSet` d'une photo (déclinaisons WebP générées à l'envoi). */
export const srcsetFixe = (image: ImagePublique): string =>
  image.declinaisons.length > 0
    ? image.declinaisons.map((d) => `${d.url} ${d.largeur}w`).join(', ')
    : (srcsetCloudinary(image.url) ?? image.url)

/** Résolution complète d'un emplacement, avec repli sur un chemin du dépôt. */
export function photoOuRepli(cle: string, repli: string): { src: string; srcSet?: string } {
  const image = photoFixe(cle)
  if (!image) return { src: repli }
  return { src: image.url, srcSet: srcsetFixe(image) }
}
