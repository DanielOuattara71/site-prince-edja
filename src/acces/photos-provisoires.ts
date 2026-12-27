import { img } from '@/lib/images'

/**
 * Photos de banque d'images (Unsplash) envoyées pour les essais, à la place des vraies pièces.
 * Le site ne les montre jamais : il affiche le visuel « à venir » de la pièce. Une vraie photo
 * envoyée dans l'admin a un autre identifiant et s'affiche donc d'elle-même. Fichier à supprimer
 * quand les dix pièces ont leur photo.
 */
const MEDIAS_PROVISOIRES = [
  'eeb01f16-c43a-4a1d-9e2f-d13d4c4c02db', // agadez
  'f8ca234b-06ba-4bd2-ae18-5e793f363246', // akuaba
  'b7a9bc0b-16dd-4483-ae4d-42ed3de9870b', // baobabe
  'e6710860-94a6-4c7d-ad6d-709d2e5935ee', // baoule
  'ec2b5e96-e6aa-4797-83e0-b03cac88a520', // deangle
  'dbb909bf-b611-408f-975e-1e9dce74c865', // kowe
  '8d050c4e-62dc-4d10-9582-766898018986', // mambo
  '33458064-45b3-468f-aaa1-e3c5f6a08b17', // nka
  '1f842147-05bd-454f-b6a1-9d588d9598cb', // oba
  'fde5c36b-2e31-4c50-9bb0-73d4228d2eb0', // okoro
  'images_boutique_agadez', // tuile « Edja Shop » de la galerie d'accueil
]

/**
 * Images à ne pas montrer hors de leur sujet. Une vraie image envoyée dans l'admin a un autre
 * identifiant et s'affiche donc d'elle-même.
 */
const IMAGES_ECARTEES = [
  // Photos d'un autre lieu : elles restent celles de leur film, mais n'illustrent ni une ville ni
  // Taste & Travel.
  '11fbc4e4-ce8c-442a-a96b-d59acdf39985', // plage de Sassandra : Dakar et l'affiche du film
  'cc1a3d39-c8f3-4197-a6c2-1a0365d4aba5', // cascade de Tiassalé : Conakry
  // Visuels « IMAGE À VENIR » : X'PLORE et les quatre distinctions.
  '63de3c78-2edd-4307-a92a-41d350683322',
  'b165ec54-ae60-4d02-a9e7-e7587f691802',
  '8cb6aad2-febe-4a2f-b5b7-f583908fdba1',
  '819d9cee-5392-49cb-8911-a595c40bac32',
  '9d56b9f4-d505-418b-b7b1-f08501feeab9',
]

/** L'image d'une ville, d'un projet ou d'une distinction, ou rien si elle est écartée. */
export const imageDuSujet = (url: string): string =>
  IMAGES_ECARTEES.some((id) => url.includes(id)) ? '' : url

/**
 * Photos sans rapport avec leur film (signalées par le client le 27/12/2026) : le film affiche un
 * motif de la maison en attendant la sienne.
 */
const IMAGES_DE_FILM_ECARTEES = [
  'becc5d32-62cd-47cf-be35-e47f7449625e', // zèbres : « Les Îles mémoire » (îles Ehotilé)
  'ae7fa516-bbec-4088-9887-ac6bbb08bef5', // éléphant : « Le Dernier » (rhinocéros)
  'images_episodes_bouake', // le même éléphant, dans la galerie de l'accueil
]

/** L'image d'un film, ou rien si elle montre un autre sujet. */
export const imageDuFilm = (url: string): string =>
  IMAGES_DE_FILM_ECARTEES.some((id) => url.includes(id)) ? '' : url

export const estMediaProvisoire = (url: string): boolean =>
  MEDIAS_PROVISOIRES.some((id) => url.includes(id))

/** Visuel « à venir » d'une pièce, dans `public/images/boutique/`. */
export const visuelAVenir = (slug: string): string => img(`images/boutique/${slug}.jpg`)

/** La pièce n'a pas encore sa vraie photo : l'interface doit le dire. */
export const estPhotoProvisoire = (image: string): boolean =>
  /\/boutique\/[a-z-]+\.jpg$/.test(image) || estMediaProvisoire(image)

/** Tuile « Edja Shop » de l'accueil : un vrai portrait, en attendant une photo de pièce. */
export const TUILE_BOUTIQUE = {
  src: img('images/boutique/portes/oba.jpg'),
  alt: 'Prince Edja portant des bagues dorées',
}
