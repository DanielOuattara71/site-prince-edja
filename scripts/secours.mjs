/**
 * Contenu de secours : le dernier contenu public connu, livré avec le site. Il ne sert que si l'API
 * ne répond pas et qu'aucune version n'est en mémoire (`src/serveur/site.ts`).
 *
 * À chaque construction, l'API donne une version fraîche ; si elle ne répond pas, les fichiers
 * `secours/*.json` du dépôt servent. Pour les rafraîchir à la main :
 *   PUBLIC_API_URL=https://… npm run secours
 * Ils ne contiennent que ce que l'API publie déjà à tout le monde.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const LANGUES = ['fr', 'en']
const fichier = (langue) => resolve('secours', `${langue}.json`)

async function depuisApi(api, langue) {
  const reponse = await fetch(`${api}/public/api/v1/instantane?langue=${langue}`, {
    signal: AbortSignal.timeout(20_000),
  })
  if (!reponse.ok) throw new Error(`statut ${reponse.status}`)
  const lu = await reponse.json()
  if (lu.langue !== langue || !lu.donnees?.articles || !lu.donnees.site)
    throw new Error('contenu incomplet')
  return lu
}

/** Une version par langue ; les deux viennent de la même source. */
export async function lireSecours(api) {
  try {
    if (!api) throw new Error('PUBLIC_API_URL absente')
    const versions = await Promise.all(LANGUES.map((langue) => depuisApi(api, langue)))
    return { origine: 'API', versions: { fr: versions[0], en: versions[1] } }
  } catch (cause) {
    const versions = await Promise.all(
      LANGUES.map(async (langue) => JSON.parse(await readFile(fichier(langue), 'utf8'))),
    )
    return {
      origine: `fichiers du dépôt (${cause.message})`,
      versions: { fr: versions[0], en: versions[1] },
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { origine, versions } = await lireSecours(
    process.env.PUBLIC_API_URL?.trim().replace(/\/+$/, ''),
  )
  if (origine !== 'API') throw new Error(`API illisible, fichiers gardés : ${origine}`)
  for (const langue of LANGUES)
    await writeFile(fichier(langue), `${JSON.stringify(versions[langue], null, 1)}\n`)
  console.log(`[secours] fichiers à jour, contenu du ${versions.fr.genereLe}`)
}
