/** Largeur des capitales d'Anton, en millièmes de corps, sans crénage (mesurée dans la police). */
const LARGEURS: Record<string, number> = {
  A: 485,
  B: 479,
  C: 474,
  D: 493,
  E: 412,
  F: 399,
  G: 485,
  H: 499,
  I: 227,
  J: 466,
  K: 472,
  L: 397,
  M: 746,
  N: 498,
  O: 486,
  P: 472,
  Q: 494,
  R: 477,
  S: 461,
  T: 396,
  U: 474,
  V: 469,
  W: 712,
  X: 484,
  Y: 446,
  Z: 410,
  Œ: 649,
  Æ: 640,
  '1': 331,
  ' ': 234,
  '\u00a0': 234,
  '.': 229,
  '-': 311,
  '’': 232,
  "'": 214,
  '&': 520,
  '·': 234,
  ',': 236,
  ':': 242,
  '(': 291,
  ')': 291,
}
/** Chiffres et signes inconnus : prudent, le titre sera un peu plus petit, jamais coupé. */
const DEFAUT = 600

/** Un accent ne change pas la largeur d'une capitale : « Ê » a celle de « E ». */
const largeur = (texte: string) =>
  [...texte.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()].reduce(
    (total, signe) => total + (LARGEURS[signe] ?? DEFAUT),
    0,
  ) / 1000

/**
 * Largeur d'un titre géant, en corps : elle donne la taille qui remplit exactement sa colonne.
 * Hors `uneLigne`, le titre passe à la ligne entre deux mots et c'est le plus long qui décide.
 */
export const largeurTitre = (texte: string, uneLigne = false) =>
  Math.max(0.5, ...(uneLigne ? [texte] : texte.split(' ')).map(largeur))
