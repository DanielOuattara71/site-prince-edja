/**
 * Couche d'accès — Edja Shop : bijoux, livres et lookbook. La pagination et les filtres du
 * catalogue sont dans `@/lib/catalogue`, qui lit ce module.
 */
import { BIJOUX as BIJOUX_DEPART } from '@/data/content'
import { GALERIE_SHOP as GALERIE_SHOP_DEPART } from '@/data/shop'
import { LIVRES_MOCK } from '@/data/livres'
import { PIECES as PIECES_DEPART } from '@/data/shop'
import type { Bijou, GalerieImage } from '@/types'
import { versGalerieBoutique, versProduit, type GaleriePublique, type ProduitPublic } from './adaptateurs'
import { lireFamille, SOURCE_API, surDonnees } from './source'
import type { Langue } from '@/i18n/dictionnaire'

export { FILTRES_SHOP } from '@/data/shop'

/**
 * Lookbook d'Edja Shop (contrat 1.16.0 § 33) : les images de la galerie « boutique » de l'admin.
 * Sans aucune image publiée, les visuels de départ du dépôt tiennent la place.
 */
export let GALERIE_SHOP: GalerieImage[] = GALERIE_SHOP_DEPART
/** Les bijoux, avec leurs données commerciales. */
export let PIECES: Bijou[] = []
export let BIJOUX: Bijou[] = []
export let LIVRES: Bijou[] = []

surDonnees(() => {
  if (!SOURCE_API) {
    BIJOUX = BIJOUX_DEPART
    PIECES = PIECES_DEPART
    LIVRES = LIVRES_MOCK
    return
  }
  const produits = lireFamille<ProduitPublic[]>('produits')
  BIJOUX = produits.filter((p) => p.type === 'bijou').map(versProduit)
  PIECES = BIJOUX
  LIVRES = produits.filter((p) => p.type === 'livre').map(versProduit)
  const galerie = lireFamille<GaleriePublique[]>('galerie')
    .filter((g) => g.emplacement === 'boutique')
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
    .map(versGalerieBoutique)
  GALERIE_SHOP = galerie.length > 0 ? galerie : GALERIE_SHOP_DEPART
})

/** Textes d'une pièce dans la langue active, avec repli FR quand la traduction manque. */
export const nomBijou = (bijou: Bijou, langue: Langue) =>
  langue === 'en' && bijou.nomEn ? bijou.nomEn : bijou.nom
export const cultureBijou = (bijou: Bijou, langue: Langue) =>
  langue === 'en' && bijou.cultureEn ? bijou.cultureEn : bijou.culture
export const histoireBijou = (bijou: Bijou, langue: Langue) =>
  langue === 'en' && bijou.histoireEn ? bijou.histoireEn : bijou.histoire
