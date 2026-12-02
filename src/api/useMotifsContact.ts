import { CONTACT_MOTIFS } from '@/acces/preuves'
import type { ContactMotif } from '@/types'
import { useFamilleApi } from '@/api/useFamilleApi'

interface MotifPublic {
  numero?: string
  ordre?: number
  titre?: string
  description?: string | null
  traduction?: { titre?: string; description?: string | null } | null
}

/** Motifs de contact : `GET /contenus/motif-contact`, repli `CONTACT_MOTIFS`. */
export function useMotifsContact(): ContactMotif[] {
  const api = useFamilleApi<MotifPublic[]>('motif-contact')
  if (api.actif?.length) {
    return api.actif.map((m, index) => {
      const numero = m.numero ?? String(m.ordre ?? index + 1).padStart(2, '0')
      const titre = m.titre ?? m.traduction?.titre ?? ''
      const description = m.description ?? m.traduction?.description ?? ''
      return { numero, titre, description, titreEn: null, descriptionEn: null }
    })
  }
  return CONTACT_MOTIFS
}
