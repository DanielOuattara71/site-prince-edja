/**
 * Chargement des données publiques au moment de la visite (et non plus seulement au build).
 *
 * Même contrat, mêmes schémas Zod que `scripts/charger-donnees.core.ts` : les JSON générés
 * restent le repli (SEO, hors ligne, API indisponible), la réponse live les remplace dès
 * qu'elle arrive. Cache mémoire court, par famille et par langue ; une seule requête en vol
 * par clé pour éviter de taper Render à chaque navigation.
 */
import { adresseApi } from '@/lib/formulaire'
import type { Langue } from '@/i18n/dictionnaire'
import { ficheProduit, pageProduits, type ProduitPublic } from '@/schemas/api-publique'

const TTL_MS = 60_000

export type FamilleRuntime = 'produits'

const cache = new Map<string, { valeur: unknown; expire: number }>()
const enCours = new Map<string, Promise<unknown>>()

async function lire<T>(chemin: string): Promise<T> {
  const base = adresseApi()
  if (!base) throw new Error('API non configurée')
  const reponse = await fetch(`${base}/public/api/v1${chemin}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  })
  if (!reponse.ok) throw new Error(`API ${reponse.status}`)
  return (await reponse.json()) as T
}

async function chargerProduits(langue: Langue): Promise<ProduitPublic[]> {
  const items: ProduitPublic[] = []
  for (let page = 1; ; page += 1) {
    const lot = pageProduits.parse(
      await lire(`/boutique/produits?langue=${langue}&pageSize=100&page=${page}`),
    )
    items.push(...lot.items)
    if (page >= lot.totalPages || lot.items.length === 0) break
  }
  // La liste porte `varianteIds`, la fiche porte `variantes`, `histoire`, `galerie`…
  return Promise.all(
    items.map(async (produit) => {
      const fiche = ficheProduit.parse(
        await lire(
          `/boutique/produits/${encodeURIComponent(produit.slug)}?type=${produit.type}&langue=${langue}`,
        ),
      )
      const { varianteIds, ...reste } = fiche
      return { ...produit, ...reste, varianteIds: varianteIds ?? produit.varianteIds }
    }),
  )
}

const CHARGEURS: Record<FamilleRuntime, (langue: Langue) => Promise<unknown>> = {
  produits: chargerProduits,
}

/** Données live d'une famille, ou `null` si l'API n'est pas configurée. */
export function donneesApiDisponibles(): boolean {
  // Les tests de composants restent déterministes : aucun fetch réseau, données du build.
  if (import.meta.env.MODE === 'test') return false
  return adresseApi() !== null
}

export async function chargerDonnees<T>(famille: FamilleRuntime, langue: Langue): Promise<T> {
  const cle = `${famille}:${langue}`
  const valide = cache.get(cle)
  if (valide && valide.expire > Date.now()) return valide.valeur as T

  const enVol = enCours.get(cle)
  if (enVol) return enVol as Promise<T>

  const promesse = CHARGEURS[famille](langue)
    .then((valeur) => {
      cache.set(cle, { valeur, expire: Date.now() + TTL_MS })
      return valeur
    })
    .finally(() => {
      enCours.delete(cle)
    })
  enCours.set(cle, promesse)
  return promesse as Promise<T>
}

/** Force un rechargement (bouton « Réessayer »). */
export function invaliderDonnees(famille: FamilleRuntime, langue: Langue): void {
  cache.delete(`${famille}:${langue}`)
}
