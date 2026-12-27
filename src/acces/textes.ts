/**
 * Textes d'interface modifiés dans l'admin (contrat 1.25.0 § 42) : seulement ceux qui diffèrent
 * des valeurs de départ. Les autres restent ceux de `src/i18n/dictionnaire.ts`.
 */
import { lireFamille, SOURCE_API, surDonnees } from './source'

export let TEXTES: Record<string, { fr?: string; en?: string }> = {}
surDonnees(() => {
  if (SOURCE_API) TEXTES = lireFamille<typeof TEXTES>('textes')
})
