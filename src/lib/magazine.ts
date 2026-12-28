/** Une place de la grille : ses colonnes, sa taille et son rang dans la rangée (dévoilement). */
export interface PlaceMagazine {
  classe: string
  grande: boolean
  rang: number
}

// Côte à côte, deux cartes de même taille s'alignent par le haut : un nom sur deux lignes ne
// décale plus la photo. À côté d'une grande, les petites restent posées en bas.
const PETITE = 'self-start lg:self-end lg:col-span-2'
const MOYENNE = 'self-start lg:col-span-3'
const GRANDE = 'col-span-2 lg:col-span-6'

/** Trois rangées qui se répètent, sur douze colonnes. Sur téléphone : deux colonnes. */
const RANGEES = [
  [MOYENNE, MOYENNE, MOYENNE, MOYENNE],
  [PETITE, PETITE, `${GRANDE} lg:col-start-7`],
  [`${GRANDE} lg:col-start-1`, `${PETITE} lg:col-start-9`, PETITE],
]

/** Répartit les produits. Une rangée incomplète reste en taille moyenne (filtres, fin de liste). */
export function placesMagazine(total: number): PlaceMagazine[] {
  const places: PlaceMagazine[] = []
  for (let n = 0; places.length < total; n++) {
    const modele = RANGEES[n % RANGEES.length]!
    const reste = total - places.length
    const rangee = modele.length <= reste ? modele : modele.slice(0, reste).map(() => MOYENNE)
    rangee.forEach((classe, rang) =>
      places.push({ classe, rang, grande: classe.startsWith(GRANDE) }),
    )
  }
  return places
}
