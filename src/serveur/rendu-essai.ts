/** Rend une page avec des données d'essai, comme le serveur de pages. Le test déclare d'abord
 *  `vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')`. */
import { instantane } from './instantane-essai'

export async function rendrePage(
  chemin: string,
  donnees: Record<string, unknown>,
): Promise<string> {
  const { appliquerInstantane } = await import('@/acces/source')
  const { rendreRoute } = await import('@/entry-server')
  appliquerInstantane(instantane(donnees))
  const rendu = await rendreRoute(chemin, 'https://site.test')
  return (rendu?.html ?? '').replaceAll('<!-- -->', '')
}

/** Le contenu principal seul, sans menu ni pied de page. */
export const principal = (html: string) => /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? ''
