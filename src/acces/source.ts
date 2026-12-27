/**
 * Source unique des données du site.
 *
 * - `PUBLIC_DATA_SOURCE=api` (en ligne) : l'instantané public de l'API (contrat 1.25.0 § 42). Le
 *   serveur de pages l'applique avant chaque rendu et l'écrit dans le HTML ; le navigateur part de
 *   ce même instantané, puis en applique un plus récent s'il y en a un. Aucune donnée qui change
 *   n'est dans le code construit.
 * - sinon (développement, tests) : les données de départ de `src/data/`.
 *
 * Les modules de `src/acces/` exportent des valeurs vivantes (`export let`) recalculées par
 * `surDonnees` à chaque instantané. Les composants les lisent pendant leur rendu, jamais au
 * chargement d'un module.
 */
import { enregistrerMedias } from '@/lib/images'

export const SOURCE_API = import.meta.env.PUBLIC_DATA_SOURCE === 'api'

/** Identifiant de la balise JSON qui porte les données dans le HTML. */
export const ID_DONNEES = 'donnees-du-site'

export interface Instantane {
  langue: string
  genereLe: string
  /** Empreinte des données, écrite par le serveur de pages : égale = rien n'a changé. */
  empreinte?: string
  donnees: Record<string, unknown>
}

/** L'instantané qui a servi à rendre cette page, écrit dans le HTML par le serveur. */
function lireDansLaPage(): Instantane | null {
  if (!SOURCE_API || typeof document === 'undefined') return null
  const texte = document.getElementById(ID_DONNEES)?.textContent
  return texte ? (JSON.parse(texte) as Instantane) : null
}

let courant: Instantane | null = lireDansLaPage()
let version = 0
const recalculs: (() => void)[] = []
const ecouteurs = new Set<() => void>()

/** Enregistre un calcul, joué tout de suite si les données sont là, puis à chaque instantané.
 *  L'ordre d'enregistrement suit les imports : une valeur dérivée passe après sa source. */
export function surDonnees(calcul: () => void): void {
  recalculs.push(calcul)
  if (!SOURCE_API || courant) calcul()
}

/** Remplace toutes les données d'un coup. Une donnée illisible remet la version précédente. */
export function appliquerInstantane(suivant: Instantane): void {
  const precedent = courant
  courant = suivant
  try {
    for (const calcul of recalculs) calcul()
  } catch (erreur) {
    courant = precedent
    if (precedent) for (const calcul of recalculs) calcul()
    throw erreur
  }
  version += 1
  for (const ecouteur of ecouteurs) ecouteur()
}

// Premier calcul : les adresses des médias sont connues avant tout le reste.
surDonnees(() => enregistrerMedias(courant?.donnees))

export const instantaneCourant = (): Instantane | null => courant
export const versionDonnees = (): number => version
export function abonnerDonnees(ecouteur: () => void): () => void {
  ecouteurs.add(ecouteur)
  return () => ecouteurs.delete(ecouteur)
}

/** Une famille de l'instantané (`articles`, `produits`…). */
export function lireFamille<T>(nom: string): T {
  const valeur = courant?.donnees[nom]
  if (valeur === undefined) throw new Error(`Données « ${nom} » absentes de l’instantané.`)
  return valeur as T
}
