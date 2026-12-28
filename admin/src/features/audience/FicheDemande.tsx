import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { demandes } from '@/api/endpoints/audience'
import type { Demande, ModificationDemande } from '@/api/schemas/audience'
import { useSession } from '@/auth/contexte-session'
import { peut } from '@/auth/permissions'
import { useNotifications } from '@/components/retours/contexte-notifications'
import { BoiteDialogue } from '@/components/ui/BoiteDialogue'
import { Bouton } from '@/components/ui/Bouton'
import { Confirmation } from '@/components/ui/Confirmation'
import { ZoneTexte } from '@/components/ui/ZoneTexte'
import { t, type CleTraduction } from '@/i18n/fr'
import { formaterDateHeure } from '@/lib/dates'
import { messageErreur } from '@/lib/message-erreur'

/**
 * Fiche d'une demande de pièce (contrat § 12.2) : le client, ses pièces, son message en entier,
 * la note de l'équipe et les étapes permises (nouvelle → en cours → conclue, ou annulée). Les deux
 * étapes sans retour demandent une confirmation.
 */
export default function FicheDemande({
  demande,
  surFermer,
}: {
  demande: Demande
  surFermer: () => void
}) {
  const { moi } = useSession()
  const peutModifier = peut(moi?.compte, 'modifier', 'demandes')
  const client = useQueryClient()
  const notifier = useNotifications()
  const [ouverte, setOuverte] = useState(demande)
  const [note, setNote] = useState(demande.noteInterne ?? '')
  const [aConfirmer, setAConfirmer] = useState<'conclue' | 'annulee' | null>(null)

  const modifier = useMutation({
    mutationFn: (modification: Omit<ModificationDemande, 'version'>) =>
      demandes.modifier(ouverte.id, { ...modification, version: ouverte.version }),
    onSuccess: (modifiee) => {
      setOuverte(modifiee)
      notifier.succes(t('demande.enregistree'))
      void client.invalidateQueries({ queryKey: ['demandes'] })
    },
    onError: (erreur) => notifier.erreur(messageErreur(erreur)),
    onSettled: () => setAConfirmer(null),
  })

  const enCours = ouverte.statut === 'en_cours'
  const finie = ouverte.statut === 'conclue' || ouverte.statut === 'annulee'

  return (
    <BoiteDialogue
      ouverte
      surFermeture={surFermer}
      titre={ouverte.nom}
      taille="large"
      actions={
        <>
          <Bouton variante="secondaire" onClick={surFermer}>
            {t('message.fermer')}
          </Bouton>
          {peutModifier && !finie ? (
            <>
              <Bouton variante="discret" onClick={() => setAConfirmer('annulee')}>
                {t('demande.annuler')}
              </Bouton>
              <Bouton
                disabled={modifier.isPending}
                onClick={() =>
                  enCours ? setAConfirmer('conclue') : modifier.mutate({ statut: 'en_cours' })
                }
              >
                {enCours ? t('demande.conclure') : t('demande.actionEnCours')}
              </Bouton>
            </>
          ) : null}
        </>
      }
    >
      <div className="space-y-5 pr-1 sm:max-h-[62vh] sm:overflow-y-auto">
        <ul className="grid gap-3 border-b border-sand-200 pb-4 text-body sm:grid-cols-2">
          <li>
            <p className="text-caption text-ink-500">{t('message.email')}</p>
            <a
              className="font-semibold text-clay-700 underline underline-offset-4"
              href={`mailto:${ouverte.email}`}
            >
              {ouverte.email}
            </a>
          </li>
          <li>
            <p className="text-caption text-ink-500">{t('message.recusLe')}</p>
            <p className="tnum text-ink-900">{formaterDateHeure(ouverte.creeLe)}</p>
          </li>
          <li>
            <p className="text-caption text-ink-500">{t('liste.statut')}</p>
            <p className="font-semibold text-ink-900">
              {t(`statut.${ouverte.statut}` as CleTraduction)}
            </p>
          </li>
        </ul>

        <div>
          <p className="text-caption text-ink-500">{t('demande.pieces')}</p>
          <ul className="mt-1 list-disc pl-5 text-body text-ink-900">
            {ouverte.lignes.map((ligne) => (
              <li key={ligne.varianteId}>{ligne.libelle}</li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-caption text-ink-500">{t('message.contenu')}</p>
          <p className="mt-1 whitespace-pre-wrap text-body text-ink-900">
            {ouverte.message ?? t('demande.sansMessage')}
          </p>
        </div>

        {peutModifier ? (
          <div className="space-y-3">
            <ZoneTexte
              libelle={t('message.noteInterne')}
              aide={t('demande.noteAide')}
              maxLength={4000}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <Bouton
              variante="secondaire"
              disabled={modifier.isPending || note.trim() === (ouverte.noteInterne ?? '')}
              onClick={() => modifier.mutate({ noteInterne: note.trim() || null })}
            >
              {t('demande.enregistrerNote')}
            </Bouton>
          </div>
        ) : null}
      </div>

      {aConfirmer ? (
        <Confirmation
          ouverte
          titre={t(aConfirmer === 'conclue' ? 'demande.conclureTitre' : 'demande.annulerTitre')}
          objet={ouverte.nom}
          consequence={t('demande.sansRetour')}
          libelleConfirmer={t(aConfirmer === 'conclue' ? 'demande.conclure' : 'demande.annuler')}
          danger={aConfirmer === 'annulee'}
          enCours={modifier.isPending}
          surConfirmer={() => modifier.mutate({ statut: aConfirmer })}
          surAnnuler={() => setAConfirmer(null)}
        />
      ) : null}
    </BoiteDialogue>
  )
}
