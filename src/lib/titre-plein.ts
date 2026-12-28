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

const ESPACE = 0.234

/**
 * Largeur d'un titre géant, en corps : elle donne la taille qui remplit exactement sa colonne sans
 * dépasser `lignes` lignes. Un titre court passe à la ligne entre deux mots et c'est son mot le plus
 * long qui décide ; un titre long rétrécit, au lieu d'empiler quinze lignes géantes.
 */
export function largeurTitre(texte: string, lignes = Number.POSITIVE_INFINITY): number {
  if (lignes === 1) return Math.max(0.5, largeur(texte))
  const mots = texte.split(' ').map(largeur)
  const plusLong = Math.max(0.5, ...mots)
  let limite = plusLong
  for (;;) {
    let prises = 1
    let cours = 0
    let suivante = Number.POSITIVE_INFINITY
    for (const mot of mots) {
      const avec = cours ? cours + ESPACE + mot : mot
      if (avec <= limite) cours = avec
      else {
        suivante = Math.min(suivante, avec)
        prises += 1
        cours = mot
      }
    }
    // Sur une ligne de plusieurs mots, l'arrondi des lettres au pixel ajoute jusqu'à 1 %.
    if (prises <= lignes) return limite > plusLong ? limite * 1.012 : limite
    limite = suivante
  }
}

/** Lignes d'un titre prévu sur une seule : au-delà d'une vingtaine de corps, il serait minuscule. */
export const lignesGrandTitre = (texte: string) =>
  Math.min(3, Math.ceil(largeurTitre(texte, 1) / 20))
