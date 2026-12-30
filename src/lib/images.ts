/**
 * Adresses des images et des vidéos du site : tout passe par ce fichier, aucune page n'écrit une
 * adresse Cloudinary à la main.
 *
 * L'admin envoie les médias à Cloudinary. L'API donne leur adresse d'origine ; Cloudinary fabrique
 * à la demande le format et le poids adaptés (`f_auto,q_auto`), dans une courte liste de largeurs.
 * Le point de cadrage choisi dans l'admin devient la position de l'image dans son cadre.
 */
const BASE_CLOUDINARY = import.meta.env.PUBLIC_IMAGES_BASE_URL?.trim().replace(/\/+$/, '')

/** Image livrée avec le code (`public/images/`), ou sa copie Cloudinary si la base est donnée. */
export const img = (chemin: `images/${string}`): string =>
  BASE_CLOUDINARY
    ? `${BASE_CLOUDINARY}/${chemin.slice('images/'.length)}`
    : `${import.meta.env.BASE_URL}${chemin}`

/**
 * Images du design rangées dans Cloudinary (dossier `accueil`), envoyées le 27/12/2026. L'adresse
 * contient l'empreinte du fichier : une nouvelle image a une nouvelle adresse.
 */
const DESIGN = 'https://res.cloudinary.com/amtflrwz/image/upload/prince-edja/accueil/'
export const MASCOTTE = `${DESIGN}mascotte-a36e3e1f`
export const LOGO_TV5MONDE = `${DESIGN}logo-tv5monde-dd03cf75`
/** Vignette des liens partagés : en JPEG, que tous les réseaux sociaux savent lire. */
export const IMAGE_PARTAGE = `${DESIGN}partage-e8485796.jpg`

const LARGEURS = [480, 960, 1600]

/** Ce que l'API sait d'un média, retrouvé par son adresse. */
interface Media {
  video: string | null
  cadrage: { x: number; y: number }
  largeur?: number | null
  hauteur?: number | null
  declinaisons: { largeur: number; url: string }[]
}
let medias: ReadonlyMap<string, Media> = new Map()

/** Relève tous les médias d'un instantané, où qu'ils soient. */
export function enregistrerMedias(donnees: unknown): void {
  const trouves = new Map<string, Media>()
  const parcourir = (valeur: unknown): void => {
    if (Array.isArray(valeur)) return valeur.forEach(parcourir)
    if (!valeur || typeof valeur !== 'object') return
    const m = valeur as Partial<Media> & { url?: unknown }
    if (typeof m.url === 'string' && Array.isArray(m.declinaisons))
      trouves.set(m.url, {
        video: m.video ?? null,
        cadrage: m.cadrage ?? { x: 50, y: 50 },
        largeur: m.largeur,
        hauteur: m.hauteur,
        declinaisons: m.declinaisons,
      })
    else Object.values(valeur).forEach(parcourir)
  }
  parcourir(donnees)
  medias = trouves
}

/** Découpe une adresse Cloudinary d'origine ; `null` pour toute autre adresse. */
function decouper(url: string): { debut: string; reste: string } | null {
  const [, debut, reste] =
    /^(https:\/\/res\.cloudinary\.com\/[^/]+\/(?:image|video)\/upload\/)(.+)$/.exec(url) ?? []
  // `so_0/` est l'image d'attente d'une vidéo ; toute autre transformation reste telle quelle.
  if (!debut || !reste || /^(?!so_0\/)[a-z]{1,3}_[^/]+\//.test(reste)) return null
  return { debut, reste }
}

/** `srcSet` d'une image de contenu, ou `undefined` si elle n'existe qu'en une taille. */
export function srcSetDe(url: string): string | undefined {
  const parties = decouper(url)
  if (parties) {
    const attente = parties.reste.startsWith('so_0/')
    const id = attente ? parties.reste.slice('so_0/'.length) : parties.reste
    const options = attente ? 'so_0,q_auto' : 'f_auto,q_auto'
    return LARGEURS.map((l) => `${parties.debut}${options},c_limit,w_${l}/${id} ${l}w`).join(', ')
  }
  const declinaisons = medias.get(url)?.declinaisons ?? []
  return declinaisons.map((d) => `${d.url} ${d.largeur}w`).join(', ') || undefined
}

/**
 * Portraits livrés avec le site : le visage n'est pas au centre de la photo. Un point choisi dans
 * l'admin passe avant ; une nouvelle photo a une autre adresse et n'est pas concernée.
 */
const VISAGES: [fin: string, x: number, y: number][] = [
  ['fixes/accueil-heros', 31, 50],
  ['images/hero/hero-prince-edja-2000.jpg', 31, 50],
  ['images_journal_raconter-pour-exister', 31, 50],
  ['images_a-propos_portrait-edja', 50, 24],
  ['images/a-propos/portrait-edja.jpg', 50, 24],
  ['images/boutique/portes/oba.jpg', 50, 12],
]

/** Position de l'image dans son cadre ; rien si le centre convient. */
export function cadrageDe(url: string): { objectPosition: string } | undefined {
  const c = medias.get(url)?.cadrage
  if (c && (c.x !== 50 || c.y !== 50)) return { objectPosition: `${c.x}% ${c.y}%` }
  const [, x, y] = VISAGES.find(([fin]) => url.endsWith(fin)) ?? []
  return x === undefined ? undefined : { objectPosition: `${x}% ${y}%` }
}

/** Photos livrées avec le site, dont l'API ne connaît pas les dimensions. */
const PROPORTIONS: [fin: RegExp, proportion: number][] = [
  [/journal[_/]raconter-pour-exister(\.jpg)?$/, 1.777],
  [/journal[_/]afrique-multitude-de-mondes(\.jpg)?$/, 0.665],
  [/episodes[_/]sassandra(\.jpg)?$/, 1.334],
  [/a-propos[_/]portrait-edja(\.jpg)?$/, 0.667],
  [/boutique\/portes\/oba\.jpg$/, 0.8],
]

/** Largeur divisée par hauteur ; 3:2, le format photo courant, quand rien ne la donne. */
export function proportionDe(url: string): number {
  const { largeur, hauteur } = medias.get(url) ?? {}
  if (largeur && hauteur) return Math.round((largeur / hauteur) * 1000) / 1000
  return PROPORTIONS.find(([fin]) => fin.test(url))?.[1] ?? 1.5
}

/** Vidéo muette et courte d'un média (20 s au plus), adaptée à la largeur de l'écran. */
export function videoDe(url: string, largeurEcran: number): string | null {
  const video = medias.get(url)?.video
  if (!video) return null
  const parties = decouper(video)
  if (!parties) return video
  const largeur = largeurEcran < 768 ? 720 : 1600
  return `${parties.debut}f_auto:video,q_auto,ac_none,du_20,c_limit,w_${largeur}/${parties.reste}`
}

/**
 * Sources alternatives d'une image de contenu.
 *
 * Les visuels statiques du dépôt font jusqu'à 554 Ko : les servir tels quels à un téléphone de
 * 390 px est un gaspillage de plusieurs centaines de kilooctets. Chacun possède une déclinaison
 * à 640 px (`<nom>-640.jpg`, générée par `npm run images`), et ce helper construit le `srcset` à
 * partir du chemin — il n'y a donc rien à dupliquer dans les données.
 *
 * Les médias servis par l'API sont des URL absolues : en leur appliquant `-640.jpg`, on
 * fabriquerait une URL inexistante (404, image vide). Ceux de Cloudinary passent par
 * `srcSetDe` ; pour les autres, le navigateur utilise l'image source.
 */
export const srcsetContenu = (src: string): string | undefined => {
  if (/^https?:\/\//.test(src)) return srcSetDe(src)
  if (!src.endsWith('.jpg')) return undefined
  return `${src.replace(/\.jpg$/, '-640.jpg')} 640w, ${src} 1600w`
}
