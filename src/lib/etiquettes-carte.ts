import { largeurTitre } from '@/lib/titre-plein'

/**
 * Côté du repère où se pose le nom de l'étape. « aucun » : la place manque, le nom couvrirait un
 * voisin. Le numéro reste sur la carte, et la liste à côté donne le nom.
 */
export type Cote = 'droite' | 'gauche' | 'bas' | 'haut' | 'aucun'

/** Mesures en pixels, tenues par `.marqueur-etape` (globals.css). */
export interface Repere {
  rayon: number
  ecart: number
  corps: number
  marge: number
  hauteur: number
}
export const REPERE: Repere = { rayon: 17, ecart: 6, corps: 14, marge: 8, hauteur: 26 }
export const REPERE_MOBILE: Repere = { rayon: 13, ecart: 4, corps: 12, marge: 6, hauteur: 21 }

const AIR = 4
/** Au-delà de cette surface cachée (px²), mieux vaut pas de nom du tout. */
const GENE_SANS_NOM = 80
const NULLE = { x1: 0, y1: 0, x2: 0, y2: 0 }
const ORDRE: Cote[] = ['droite', 'gauche', 'bas', 'haut']

interface Boite {
  x1: number
  y1: number
  x2: number
  y2: number
}
interface Point {
  x: number
  y: number
}

/** Nom posé sur la carte : au-delà de 22 signes, il couvrait ses voisins et sortait du cadre. */
export function nomCourt(nom: string, max = 22): string {
  if (nom.length <= max) return nom
  const coupe = nom.slice(0, max - 1)
  const mots = nom[max - 1] === ' ' ? coupe : coupe.replace(/\s+\S*$/, '')
  // Ni petit mot (« et », « de la ») ni ponctuation avant les points de suspension.
  return `${mots.replace(/(\s+\S{1,3})+$/, '').replace(/[\s,;:.-]+$/, '')}…`
}

export function boiteEtiquette(point: Point, nom: string, cote: Cote, r = REPERE): Boite {
  // `AIR` : deux noms voisins ne se touchent pas, même si la police varie d'un pixel.
  const l = largeurTitre(nom, 1) * r.corps * 1.06 + r.marge * 2 + AIR
  const h = r.hauteur + AIR
  const d = r.rayon + r.ecart
  const x1 = cote === 'droite' ? point.x + d : cote === 'gauche' ? point.x - d - l : point.x - l / 2
  const y1 = cote === 'bas' ? point.y + d : cote === 'haut' ? point.y - d - h : point.y - h / 2
  return { x1, y1, x2: x1 + l, y2: y1 + h }
}

export const boiteRepere = ({ x, y }: Point, { rayon } = REPERE): Boite => ({
  x1: x - rayon,
  y1: y - rayon,
  x2: x + rayon,
  y2: y + rayon,
})

/** Surface commune à deux boîtes, 0 quand elles ne se touchent pas. */
export const recouvrement = (a: Boite, b: Boite) =>
  Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)) *
  Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1))

/**
 * Choisit un côté pour chaque nom : aucun nom ne cache un repère ni un autre nom, et aucun ne sort
 * du cadre. Quand la place manque vraiment, un nom est retiré plutôt que de couvrir ses voisins.
 *
 * On essaie les côtés étape par étape et on abandonne dès qu'une disposition fait pire que la
 * meilleure connue. `ESSAIS` borne le calcul si une saison compte beaucoup d'étapes.
 */
const ESSAIS = 20_000
export function placerEtiquettes(
  etapes: (Point & { nom: string })[],
  cadre: { largeur: number; hauteur: number },
  r = REPERE,
): Cote[] {
  const reperes = etapes.map((etape) => boiteRepere(etape, r))
  const choix = etapes.map((etape, i) => [
    ...ORDRE.map((cote, rang) => {
      const boite = boiteEtiquette(etape, etape.nom, cote, r)
      const dehors =
        Math.max(0, -boite.x1) +
        Math.max(0, -boite.y1) +
        Math.max(0, boite.x2 - cadre.largeur) +
        Math.max(0, boite.y2 - cadre.hauteur)
      const caches = reperes.reduce((n, b, j) => (i === j ? n : n + recouvrement(boite, b)), 0)
      return { cote, boite, gene: rang * 0.01 + dehors * 40 + caches }
    }).sort((a, b) => a.gene - b.gene),
    { cote: 'aucun' as Cote, boite: NULLE, gene: GENE_SANS_NOM },
  ])

  let meilleur = { gene: Infinity, cotes: [] as Cote[] }
  let essais = 0
  const placer = (i: number, gene: number, boites: Boite[], cotes: Cote[]) => {
    if (gene >= meilleur.gene) return
    if (i === choix.length) {
      meilleur = { gene, cotes }
      return
    }
    for (const c of choix[i]!) {
      if (++essais > ESSAIS && meilleur.cotes.length) return
      const heurts = boites.reduce((n, b) => n + recouvrement(c.boite, b), 0)
      placer(i + 1, gene + c.gene + heurts, [...boites, c.boite], [...cotes, c.cote])
    }
  }
  placer(0, 0, [], [])
  return meilleur.cotes
}
