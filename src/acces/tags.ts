/**
 * Étiquettes publiques (contrat 1.20.0 § 37.3). Le code reste la clé dans les contenus ; le
 * libellé administrable sert à l'affichage et à la recherche. Un code inconnu reste tel quel.
 */
import { lireFamille, SOURCE_API, surDonnees } from './source'

interface Etiquette {
  code: string
  libelle: string
}

let PAR_CODE = new Map<string, string>()
surDonnees(() => {
  if (!SOURCE_API) return
  PAR_CODE = new Map(lireFamille<Etiquette[]>('etiquettes').map((e) => [e.code, e.libelle]))
})

/** Libellé d'un code d'étiquette, avec repli sur le code lui-même. */
export function libelleTag(code: string | null | undefined): string {
  if (!code) return ''
  return PAR_CODE.get(code) ?? code
}
