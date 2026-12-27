/**
 * Résolveur unique des images servies par le dépôt (`public/images/`).
 *
 * Développement et build par défaut : chemin local sous la base du site
 * (`${BASE_URL}images/…`), exactement comme avant. Pour la mise en ligne :
 * **`PUBLIC_IMAGES_BASE_URL`** (adresse du dossier Cloudinary du site, p. ex.
 * `https://res.cloudinary.com/<cloud>/image/upload/prince-edja/site`) redirige tous les
 * visuels vers le CDN — les fichiers **restent dans `public/images/`** (repli local,
 * régénération, exemples). Jamais les deux : sans la variable, le site se comporte
 * comme hier. Le push des fichiers se fait avec `scripts/pousser-images-cloudinary.mjs`
 * le jour de la mise en ligne (voir `docs/IMAGES-CLOUDINARY.md`).
 */
const BASE_CLOUDINARY = import.meta.env.PUBLIC_IMAGES_BASE_URL?.trim().replace(/\/+$/, '')

export const img = (chemin: `images/${string}`): string =>
  BASE_CLOUDINARY ? `${BASE_CLOUDINARY}/${chemin.slice('images/'.length)}` : `${import.meta.env.BASE_URL}${chemin}`

const LARGEURS_CLOUDINARY = [480, 960, 1600]

/**
 * `srcSet` d'un média Cloudinary livré sans déclinaisons.
 *
 * Les photos envoyées depuis l'admin sont stockées en taille d'origine (jusqu'à 550 Ko) : c'est
 * Cloudinary qui les réduit et choisit le format (`f_auto,q_auto`), sans nouveau fichier à
 * envoyer. `undefined` pour toute autre adresse, ou si elle porte déjà une transformation.
 */
export function srcsetCloudinary(url: string): string | undefined {
  const parties = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/.exec(url)
  if (!parties) return undefined
  const [, debut, reste] = parties
  if (/^[a-z]{1,3}_[^/]+\//.test(reste)) return undefined
  return LARGEURS_CLOUDINARY.map(
    (l) => `${debut}f_auto,q_auto,c_limit,w_${l}/${reste} ${l}w`,
  ).join(', ')
}
