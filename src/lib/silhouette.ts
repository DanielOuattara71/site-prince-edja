import { BORNES_PAYS, COTE_DIVOIRE } from '@/lib/geo'

/** Cent unités par degré, avec une marge pour les lignes d'eau. */
const ECHELLE = 100
const MARGE = 36
/** Deux points plus proches que cela ne se distinguent pas à cette taille. */
const PAS = 2.5

export const projeter = ({ lat, lng }: { lat: number; lng: number }) => ({
  x: Math.round(MARGE + (lng - BORNES_PAYS.ouest) * ECHELLE),
  y: Math.round(MARGE + (BORNES_PAYS.nord - lat) * ECHELLE),
})

const bas = projeter({ lat: BORNES_PAYS.sud, lng: BORNES_PAYS.est })
export const VUE_PAYS = `0 0 ${bas.x + MARGE} ${bas.y + MARGE}`

/** Contour du pays pour un petit SVG écrit dans la page : même géométrie que la carte, allégée. */
export const CONTOUR_PAYS = COTE_DIVOIRE.geometry.coordinates
  .flat()
  .flatMap((anneau) => {
    const points: { x: number; y: number }[] = []
    for (const [lng, lat] of anneau) {
      const point = projeter({ lat: lat!, lng: lng! })
      const dernier = points.at(-1)
      if (!dernier || Math.hypot(point.x - dernier.x, point.y - dernier.y) >= PAS)
        points.push(point)
    }
    return points.length > 3 ? [`M${points.map(({ x, y }) => `${x} ${y}`).join('L')}Z`] : []
  })
  .join('')
