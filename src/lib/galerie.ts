/**
 * Mise en rangées de la galerie : dans une rangée, les photos ont la même hauteur et chacune garde
 * ses proportions, donc rien n'est coupé.
 */
interface Rangee<T> {
  photos: T[]
  /** Somme des proportions : la part de chaque photo dans la largeur. */
  somme: number
  /** Largeur de la rangée, en pourcentage. */
  largeur: number
}

/** Une rangée est pleine quand elle est au moins 2,1 fois plus large que haute. */
const PLEINE = 2.1

export function enRangees<T extends { proportion: number }>(photos: T[]): Rangee<T>[] {
  const rangees: Rangee<T>[] = []
  for (const photo of photos) {
    const derniere = rangees.at(-1)
    if (derniere && derniere.somme < PLEINE) {
      derniere.photos.push(photo)
      derniere.somme += photo.proportion
    } else rangees.push({ photos: [photo], somme: photo.proportion, largeur: 100 })
  }
  for (const r of rangees) r.largeur = Math.min(100, Math.round((r.somme / PLEINE) * 100))
  return rangees
}
