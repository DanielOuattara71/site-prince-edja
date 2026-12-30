/** Couche d'accès — Accueil : ce que la page tire des autres familles, sans jamais se répéter. */
import { img } from '@/lib/images'
import type { Article, GalleryItem } from '@/types'
import { ARTICLES } from './journal'
import { photoOuRepli } from './photos'
import { GALLERY } from './preuves'
import { EPISODES_XPLORE } from './projets'

/** Portrait de l'accueil : l'emplacement `accueil.portrait` de l'admin, sinon celui du dépôt. */
export const portraitAccueil = () =>
  photoOuRepli('accueil.portrait', img(`images/a-propos/portrait-edja.jpg`))

/** L'article à la une : le dernier publié. */
export const articleALaUne = (): Article | undefined =>
  ARTICLES.find((article) => article.statut === 'publié')

/** Les articles du bloc « Journal » : tous, sauf celui déjà montré à la une. */
export const autresArticles = (): Article[] => {
  const une = articleALaUne()
  return ARTICLES.filter((article) => article !== une)
}

/**
 * Galerie de l'accueil. Le portrait est déjà affiché juste au-dessus : s'il revient dans la galerie
 * de l'admin, un film que la galerie ne montre pas encore prend sa place.
 */
export function galerieAccueil(): GalleryItem[] {
  const portrait = portraitAccueil().src
  const vus = new Set(GALLERY.map((item) => item.to))
  const films = EPISODES_XPLORE.filter((film) => film.image && !vus.has(`/xplore/${film.slug}`))
  return GALLERY.flatMap((item) => {
    if (item.src !== portrait) return [item]
    const film = films.shift()
    if (!film) return []
    return [
      {
        src: film.image,
        alt: [film.titre, film.lieu].filter(Boolean).join(', '),
        to: `/xplore/${film.slug}`,
        ratio: item.ratio,
        speed: item.speed,
        titre: film.lieu || film.titre,
      },
    ]
  })
}
