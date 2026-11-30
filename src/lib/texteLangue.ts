import type { Langue } from '@/i18n/dictionnaire'

/**
 * Lit un champ traduit (`cle` + `cleEn`) sur un objet de contenu.
 * Le champ anglais est optionnel : quand il manque, le français reste affiché.
 */
export function txt<T extends object>(objet: T, cle: string, langue: Langue): string {
  const valeur = (objet as Record<string, unknown>)[cle]
  const anglais = (objet as Record<string, unknown>)[`${cle}En`]
  if (langue === 'en' && typeof anglais === 'string' && anglais.length > 0) return anglais
  return typeof valeur === 'string' ? valeur : ''
}
