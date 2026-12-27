/** Fonction Vercel : toutes les pages du site (voir `src/serveur/site.ts` et `vercel.json`). */
import { dangerouslyDeleteByTag, getCache, waitUntil } from '@vercel/functions'
import { creerServeurDuSite, ORIGINE_SITE } from '../dist-ssr/entry-server.js'
import gabarit from '../dist-ssr/gabarit.js'

const cache = getCache({ namespace: 'prince-edja' })

const serveur = creerServeurDuSite({
  gabarit,
  api: (process.env.PUBLIC_API_URL ?? '').trim().replace(/\/+$/, ''),
  origine: ORIGINE_SITE,
  secret: process.env.SITE_PURGE_SECRET,
  memoire: {
    lire: (cle) => cache.get(cle),
    ecrire: (cle, valeur) => cache.set(cle, valeur, { ttl: 30 * 24 * 3600 }),
  },
  vider: (etiquettes) => dangerouslyDeleteByTag(etiquettes),
  arrierePlan: waitUntil,
})

export default { fetch: (requete) => serveur.traiter(requete) }
