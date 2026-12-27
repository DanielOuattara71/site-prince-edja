/**
 * Prix et disponibilité relus directement auprès de l'API, sans passer par le cache des pages.
 * Silencieux : si l'API tarde ou échoue, les valeurs déjà affichées restent. Ce n'est qu'un
 * affichage, le serveur recalcule tout au moment de la commande.
 */
import { useEffect, useState } from 'react'
import { versProduit, type ProduitPublic } from '@/acces/adaptateurs'
import { lireFamille, SOURCE_API } from '@/acces/source'
import { adresseApi } from '@/lib/formulaire'
import type { Bijou } from '@/types'

const DELAI_MS = 10_000

/** La pièce à jour, `null` si elle n'est plus publiée, `undefined` si l'API n'a pas répondu. */
export async function lireProduitFrais(slug: string): Promise<Bijou | null | undefined> {
  const base = adresseApi()
  if (!SOURCE_API || !base) return undefined
  const connu = lireFamille<ProduitPublic[]>('produits').find((p) => p.slug === slug)
  if (!connu) return undefined
  try {
    const reponse = await fetch(
      `${base}/public/api/v1/boutique/produits/${encodeURIComponent(slug)}?type=${connu.type}&langue=fr`,
      { signal: AbortSignal.timeout(DELAI_MS), cache: 'no-store' },
    )
    if (reponse.status === 404) return null
    if (!reponse.ok) return undefined
    const { prixAffiche, prixConfirme, ancienPrix, disponible, variantes } =
      (await reponse.json()) as ProduitPublic
    return versProduit({ ...connu, prixAffiche, prixConfirme, ancienPrix, disponible, variantes })
  } catch {
    return undefined
  }
}

/** Le commerce d'une pièce, d'abord celui de la page, puis celui de l'API. */
export function useCommerceFrais(piece: Bijou | undefined): Bijou['commerce'] {
  const [frais, setFrais] = useState<{ piece: Bijou; commerce: Bijou['commerce'] } | null>(null)
  useEffect(() => {
    if (!piece) return
    let vivant = true
    void lireProduitFrais(piece.slug).then((lu) => {
      if (!vivant || lu === undefined) return
      // Plus publiée : plus achetable. La page elle-même disparaît avec le vidage du cache.
      const commerce = lu ? lu.commerce : piece.commerce && { ...piece.commerce, disponible: false }
      setFrais({ piece, commerce })
    })
    return () => {
      vivant = false
    }
  }, [piece])
  return frais && frais.piece === piece ? frais.commerce : piece?.commerce
}
