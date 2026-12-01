/**
 * Couche d'accès — Edja Shop (PLAN-DE-LANCEMENT S1, S2).
 *
 * Mode API : `GET /public/api/v1/boutique/produits` puis la fiche de chaque produit, chargés à la
 * construction — les bijoux deviennent `BIJOUX`/`PIECES`, les livres `LIVRES`. Sinon :
 * `src/data/shop.ts`, `content.ts` (bijoux) et `livres.ts` (quatre livres de maquette, « (maquette) »
 * dans leur nom). La galerie éditoriale et les filtres restent ceux du site. La pagination et les
 * filtres du catalogue sont dans `@/lib/catalogue`, qui lit ce module.
 */
import { BIJOUX as BIJOUX_DEPART } from '@/data/content'
import { GALERIE_SHOP as GALERIE_SHOP_DEPART } from '@/data/shop'
import { LIVRES_MOCK } from '@/data/livres'
import { PIECES as PIECES_DEPART } from '@/data/shop'
import type { Bijou, GalerieImage } from '@/types'
import { versGalerieBoutique, versProduit, type GaleriePublique, type ProduitPublic } from './adaptateurs'
import { lireGenere, lireGenereEn, SOURCE_API } from './source'
import type { Langue } from '@/i18n/dictionnaire'

export { FILTRES_SHOP } from '@/data/shop'

/**
 * Lookbook d'Edja Shop (contrat 1.16.0 § 33) : lu depuis `GET /galeries?emplacement=boutique`.
 * Tant que l'admin n'a pas publié de galerie, les **visuels de départ du dépôt** sont rendus :
 * le lookbook est donc toujours présent, et l'admin ne fait que remplacer les images
 * (aucun contenu publié n'est inventé — ce sont les visuels historiques de la maison).
 */
const GALERIE_API: GalerieImage[] = SOURCE_API
  ? (
      (
        lireGenere<Record<string, { items: GaleriePublique[] }>>('galeries')['boutique']?.items ?? []
      ).map(versGalerieBoutique)
    )
  : []

export const GALERIE_SHOP: GalerieImage[] = GALERIE_API.length > 0 ? GALERIE_API : GALERIE_SHOP_DEPART

const PRODUITS = SOURCE_API ? lireGenere<ProduitPublic[]>('produits') : []
const PRODUITS_EN = SOURCE_API ? (lireGenereEn<ProduitPublic[]>('produits') ?? []) : []

export interface CatalogueBoutique {
  BIJOUX: Bijou[]
  PIECES: Bijou[]
  LIVRES: Bijou[]
}

/** Assemblage commun au build et au chargement API runtime : bijoux FR + traductions EN,
 *  livres, sans jamais inventer un champ absent. */
export function assemblerCatalogue(fr: ProduitPublic[], en: ProduitPublic[]): CatalogueBoutique {
  const ajouterAnglais = (piece: Bijou): Bijou => {
    const traduit = en.find((p) => p.slug === piece.slug && p.type === 'bijou')
    if (!traduit) return piece
    const trad = versProduit(traduit)
    return {
      ...piece,
      nomEn: trad.nom,
      cultureEn: trad.culture,
      histoireEn: trad.histoire,
    }
  }
  const bijoux = fr.filter((p) => p.type === 'bijou').map(versProduit).map(ajouterAnglais)
  const livres = fr.filter((p) => p.type === 'livre').map(versProduit)
  return { BIJOUX: bijoux, PIECES: bijoux, LIVRES: livres }
}

export const CATALOGUE_BUILD: CatalogueBoutique = SOURCE_API
  ? assemblerCatalogue(PRODUITS, PRODUITS_EN)
  : { BIJOUX: BIJOUX_DEPART, PIECES: PIECES_DEPART, LIVRES: LIVRES_MOCK }

/** Les bijoux. En mode API, ils portent déjà leurs données commerciales. */
export const BIJOUX: Bijou[] = CATALOGUE_BUILD.BIJOUX
/** Les bijoux enrichis de leurs données commerciales. */
export const PIECES: Bijou[] = CATALOGUE_BUILD.PIECES
/** Pièces disponibles à la demande. */
export const piecesDisponibles = PIECES.filter((piece) => piece.commerce?.disponible)
export const LIVRES: Bijou[] = CATALOGUE_BUILD.LIVRES

/** Textes d'une pièce dans la langue active, avec repli FR quand la traduction manque. */
export const nomBijou = (bijou: Bijou, langue: Langue) =>
  langue === 'en' && bijou.nomEn ? bijou.nomEn : bijou.nom
export const cultureBijou = (bijou: Bijou, langue: Langue) =>
  langue === 'en' && bijou.cultureEn ? bijou.cultureEn : bijou.culture
export const histoireBijou = (bijou: Bijou, langue: Langue) =>
  langue === 'en' && bijou.histoireEn ? bijou.histoireEn : bijou.histoire
