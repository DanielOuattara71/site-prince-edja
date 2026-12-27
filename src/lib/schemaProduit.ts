import { ORIGINE_SITE } from '@/lib/origine'
import { descriptionObjet } from '@/lib/descriptions'
import { estPhotoProvisoire } from '@/acces/photos-provisoires'
import type { Bijou } from '@/types'

/** Données structurées `Product`. Sans prix confirmé, aucune offre : jamais un prix inventé. */
export function schemaProduit(objet: Bijou, commerce: Bijou['commerce']): Record<string, unknown> {
  const adresse = `${ORIGINE_SITE}/boutique/${objet.slug}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: objet.nom,
    description: descriptionObjet(objet),
    url: adresse,
    ...(commerce?.reference ? { sku: commerce.reference } : {}),
    ...(estPhotoProvisoire(objet.image) ? {} : { image: new URL(objet.image, ORIGINE_SITE).href }),
    brand: { '@type': 'Brand', name: 'Edja Shop' },
    ...(commerce?.prixConfirme && commerce.prix != null
      ? {
          offers: {
            '@type': 'Offer',
            url: adresse,
            price: commerce.prix,
            priceCurrency: 'XOF',
            availability: `https://schema.org/${commerce.disponible ? 'InStock' : 'OutOfStock'}`,
          },
        }
      : {}),
  }
}
