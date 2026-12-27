/**
 * L'API publique classe chaque liste par date de modification : corriger une faute faisait remonter
 * le contenu en tête. Le site suit l'ordre réglé dans l'admin, et le numéro pour les films.
 */
export const parOrdre = <T extends { ordre?: number | null }>(liste: T[]): T[] =>
  [...liste].sort(
    (a, b) => (a.ordre ?? Number.MAX_SAFE_INTEGER) - (b.ordre ?? Number.MAX_SAFE_INTEGER),
  )

/** Du film 01 au dernier ; ce qui n'a pas de numéro passe à la fin. */
export const parNumero = <T extends { numero?: string }>(liste: T[]): T[] =>
  [...liste].sort((a, b) =>
    a.numero && b.numero
      ? a.numero.localeCompare(b.numero, 'fr', { numeric: true })
      : Number(!a.numero) - Number(!b.numero),
  )

/** Le contenu qui suit celui de l'adresse, en boucle ; rien s'il est seul ou absent de la liste. */
export function apres<T extends { slug: string }>(liste: T[], slug?: string): T | undefined {
  const rang = liste.findIndex((contenu) => contenu.slug === slug)
  return rang === -1 || liste.length < 2 ? undefined : liste[(rang + 1) % liste.length]
}
