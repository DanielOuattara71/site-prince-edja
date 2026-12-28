import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'

/**
 * La fiche ouverte dans une boîte de réception : celle d'une ligne cliquée, ou celle de l'adresse
 * `/demandes/:id` que donnent les e-mails d'alerte à l'équipe.
 */
export function useFicheParAdresse<T>(boite: string, lire: (id: string) => Promise<T>) {
  const { id } = useParams<{ id: string }>()
  const naviguer = useNavigate()
  const [cliquee, setCliquee] = useState<T | null>(null)
  const demandee = useQuery({
    queryKey: [boite, 'fiche', id],
    queryFn: () => lire(id ?? ''),
    enabled: id !== undefined,
  })
  return {
    fiche: cliquee ?? (id ? (demandee.data ?? null) : null),
    erreur: id ? demandee.error : null,
    ouvrir: setCliquee,
    fermer: () => {
      setCliquee(null)
      if (id) void naviguer(`/${boite}`, { replace: true })
    },
  }
}
