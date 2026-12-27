import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { cles } from '@/api/cles'
import { site } from '@/api/endpoints/contenus'
import { publicationTerminee } from '@/api/schemas/site'
import { Alerte } from '@/components/ui/Alerte'
import { t } from '@/i18n/fr'

/**
 * Suivi d'une reconstruction après une publication (RG-19, D-23) : « Site en cours de mise à
 * jour », puis le résultat. Un échec ne défait rien : le contenu reste publié, seul le site
 * n'est pas encore à jour, et le bandeau le dit.
 */
const MESSAGES: Record<string, string> = {
  WEBHOOK_ABSENT: 'Aucun service de reconstruction n’est configuré pour cet environnement.',
  CACHE_NON_VIDE:
    'Le site n’a pas répondu après cinq essais. Il se mettra à jour seul en quelques minutes ; vous pouvez aussi relancer.',
  DELAI_DEPASSE: 'Le site n’a pas confirmé sa mise à jour dans les 15 minutes.',
}

export function SuiviPublication({
  publicationId,
  surRelance,
  page = '/',
}: {
  publicationId: string
  /** Fourni par l'écran « Publication » : le lien devient une action réelle. Sans lui
   *  (éditeur de contenu), on renvoie vers l'écran de suivi. */
  surRelance?: () => void
  /** Page du site où le changement se voit. */
  page?: string
}) {
  const requete = useQuery({
    queryKey: cles.publication(publicationId),
    queryFn: () => site.publication(publicationId),
    refetchInterval: (requeteCourante) => {
      const donnees = requeteCourante.state.data
      return donnees && publicationTerminee(donnees) ? false : 3000
    },
  })
  const publication = requete.data
  if (!publication) return null

  if (publication.etat === 'reussie') {
    return (
      <Alerte ton="succes">
        <p>
          <span className="font-semibold">{t('suivi.reussie')}</span>{' '}
          <a
            href={page}
            target="_blank"
            rel="noreferrer"
            className="font-semibold underline underline-offset-4"
          >
            {t('suivi.voir')}
          </a>
        </p>
      </Alerte>
    )
  }
  if (publication.etat === 'echec') {
    const motif = publication.messageErreur ?? ''
    const message =
      MESSAGES[motif] ?? (motif.startsWith('WEBHOOK_EN_ECHEC') ? t('suivi.webhook') : motif)
    return (
      <Alerte ton="erreur">
        <p className="font-semibold">{t('suivi.echec')}</p>
        {message ? <p>{message}</p> : null}
        <p>
          {t('suivi.contenuGarde')}{' '}
          {surRelance ? (
            <button
              type="button"
              onClick={surRelance}
              className="font-semibold underline underline-offset-4"
            >
              {t('suivi.relancer')}
            </button>
          ) : (
            <Link to="/publication" className="font-semibold underline underline-offset-4">
              {t('suivi.relancer')}
            </Link>
          )}
        </p>
      </Alerte>
    )
  }
  return <Alerte>{t('suivi.enCours')}</Alerte>
}
