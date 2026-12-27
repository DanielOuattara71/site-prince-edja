import { z } from 'zod'
import { requete } from '@/api/client'
import {
  compteursCommandesSchema,
  commandeDetailSchema,
  expeditionSchema,
  listeCommandesSchema,
  type ParametresCommandes,
} from '@/api/schemas/commandes'

/** Commandes et remboursement (contrat 1.14.0 § 31.5). */
export const commandes = {
  lister(parametres: ParametresCommandes) {
    return requete('/commandes', {
      query: { ...parametres },
      schema: listeCommandesSchema,
    })
  },
  lire(numero: string) {
    return requete(`/commandes/${encodeURIComponent(numero)}`, { schema: commandeDetailSchema })
  },
  rembourser(numero: string, motif?: string) {
    return requete(`/commandes/${encodeURIComponent(numero)}/rembourser`, {
      methode: 'POST',
      corps: motif ? { motif } : {},
      schema: z.object({ statut: z.string(), dejaFait: z.boolean() }),
    })
  },
  /** Prévient le client par e-mail, avec le suivi du transporteur s'il est donné. */
  expedier(numero: string, suivi?: string) {
    return requete(`/commandes/${encodeURIComponent(numero)}/expedier`, {
      methode: 'POST',
      corps: suivi ? { suivi } : {},
      schema: z.object({ expedition: expeditionSchema }),
    })
  },
  livrer(numero: string) {
    return requete(`/commandes/${encodeURIComponent(numero)}/livrer`, {
      methode: 'POST',
      corps: {},
      schema: z.object({ expedition: expeditionSchema }),
    })
  },
  compteurs() {
    return requete('/commandes-compteurs', { schema: compteursCommandesSchema })
  },
}
