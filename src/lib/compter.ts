import type { Langue } from '@/i18n/dictionnaire'

const MOTS: Record<Langue, string[]> = {
  fr: [
    '',
    '',
    'deux',
    'trois',
    'quatre',
    'cinq',
    'six',
    'sept',
    'huit',
    'neuf',
    'dix',
    'onze',
    'douze',
  ],
  en: [
    '',
    '',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
  ],
}

/**
 * « six routes », « sept routes » : un nombre écrit dans une phrase suit le contenu de l'admin.
 * Pour un seul, `un` donne la forme entière (« une route ») ; pour aucun, le nom reste seul.
 */
export function compter(n: number, langue: Langue, un: string, plusieurs: string): string {
  if (n === 1) return un
  return n > 1 ? `${MOTS[langue][n] ?? n} ${plusieurs}` : plusieurs
}

export const majuscule = (texte: string): string => texte.charAt(0).toUpperCase() + texte.slice(1)
