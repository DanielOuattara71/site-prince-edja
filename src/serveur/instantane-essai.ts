/** Instantané factice complet, pour les tests du serveur de pages et du navigateur. */
import type { Instantane } from '@/acces/source'

export const image = (nom: string) => ({
  url: `https://res.cloudinary.com/exemple/image/upload/${nom}.jpg`,
  alt: `Exemple ${nom}`,
  largeur: 1200,
  hauteur: 800,
  declinaisons: [],
})

export const produit = (slug: string, champs: Record<string, unknown> = {}) => ({
  type: 'bijou',
  slug,
  nom: `Pièce ${slug}`,
  reference: `R-${slug}`,
  image: image(slug),
  categorie: null,
  varianteIds: [`v-${slug}`],
  prixAffiche: 1000,
  prixConfirme: true,
  ancienPrix: null,
  disponible: true,
  histoire: `Histoire de ${slug}`,
  culture: 'Exemple',
  galerie: [],
  variantes: [],
  createur: null,
  ...champs,
})

export const article = (slug: string, champs: Record<string, unknown> = {}) => ({
  id: `a-${slug}`,
  slug,
  titre: `Article ${slug}`,
  extrait: 'Extrait',
  categorie: 'Carnets',
  publieLe: '2026-01-02T00:00:00.000Z',
  image: image(slug),
  traduction: {
    titre: `Article ${slug}`,
    corps: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: `Corps de ${slug}` }] }] },
  },
  ...champs,
})

export function instantane(
  donnees: Record<string, unknown> = {},
  entete: Partial<Instantane> = {},
): Instantane {
  return {
    langue: 'fr',
    genereLe: '2026-01-01T00:00:00.000Z',
    ...entete,
    donnees: {
      ...Object.fromEntries(
        [
          'articles', 'episodes', 'projets', 'destinations', 'presse', 'distinctions', 'jalons',
          'partenaires', 'offres', 'villes', 'archive', 'univers', 'galerie', 'pages-legales',
          'categories-article', 'categories-projet', 'categories-produit', 'produits',
          'photos-fixes', 'etiquettes', 'motif-contact', 'redirections',
        ].map((nom) => [nom, []]),
      ),
      'pages-projets': {},
      reglages: { boutiqueEnLigne: false, achatOuvert: false, multiVendeurs: false, languesActives: ['fr', 'en'] },
      site: {
        nom: 'Exemple Edja', email: 'contact@exemple.test', linkedin: null, linkedinLabel: null,
        localisation: null, role: null, signature: 'Signature exemple', manifeste: 'Manifeste exemple',
        devise: null, mission: null, tagline: [], bio: [], stats: [], heroImage: null,
      },
      navigation: null,
      textes: {},
      audience: null,
      ...donnees,
    },
  }
}
