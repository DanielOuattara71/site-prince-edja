import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeferredValue, useState, type ReactNode } from 'react'
import { cles } from '@/api/cles'
import { commandes } from '@/api/endpoints/commandes'
import {
  etatCommandeSchema,
  expeditionSchema,
  type CommandeDetail,
  type CommandeResume,
  type EtatCommande,
  type Expedition,
} from '@/api/schemas/commandes'
import { FilAriane } from '@/components/layout/FilAriane'
import { TitrePage } from '@/components/layout/TitrePage'
import { useNotifications } from '@/components/retours/contexte-notifications'
import { BoiteDialogue } from '@/components/ui/BoiteDialogue'
import { Bouton } from '@/components/ui/Bouton'
import { Champ } from '@/components/ui/Champ'
import { Confirmation } from '@/components/ui/Confirmation'
import { EtatErreur } from '@/components/ui/Etats'
import { Squelette } from '@/components/ui/Squelette'
import { fr, t, type CleTraduction } from '@/i18n/fr'
import { formatFCFA } from '@/lib/format'
import { messageErreur } from '@/lib/message-erreur'

/** Écran « Commandes » (contrat 1.14.0 § 31.5, 1.28.0 § 47) : liste, livraison, remboursement. */

const PAR_PAGE = 20
const quand = (date: string | null) => (date ? new Date(date).toLocaleString('fr-FR') : '—')
const jour = (date: string) => new Date(date).toLocaleDateString('fr-FR')
const libellePaiement = (statut: string) => {
  const cle = `commandes.paiement.${statut}`
  return t(cle in fr ? (cle as CleTraduction) : 'commandes.paiement.autre')
}

function Info({ nom, children }: { nom: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-ink-700">{nom}</dt>
      <dd className="font-semibold wrap-break-word whitespace-pre-line text-ink-900">{children}</dd>
    </div>
  )
}

const CADRE =
  'grid gap-3 rounded-md border border-sand-200 bg-sand-100 p-4 text-caption sm:grid-cols-2'

function Livraison({ c }: { c: CommandeDetail }) {
  const client = useQueryClient()
  const notifier = useNotifications()
  const [suivi, setSuivi] = useState('')
  const avancer = useMutation({
    mutationFn: () =>
      c.expedition === 'a_preparer'
        ? commandes.expedier(c.numero, suivi.trim() || undefined)
        : commandes.livrer(c.numero),
    onSuccess: ({ expedition }) => {
      notifier.succes(t(expedition === 'livree' ? 'commandes.livree' : 'commandes.expediee'))
      void client.invalidateQueries({ queryKey: ['commandes'] })
    },
    onError: (erreur) => notifier.erreur(messageErreur(erreur)),
  })
  return (
    <section className="space-y-3">
      <h3 className="label-caps text-ink-700">{t('commandes.livraison')}</h3>
      <dl className={CADRE}>
        <Info nom={t('commandes.telephone')}>
          {c.telephone ? (
            <a className="underline" href={`tel:${c.telephone.replace(/[^+\d]/g, '')}`}>
              {c.telephone}
            </a>
          ) : (
            '—'
          )}
        </Info>
        <Info nom={t('commandes.adresse')}>
          {c.retrait
            ? t('commandes.retrait')
            : [c.adresse, c.ville].filter(Boolean).join('\n') || '—'}
        </Info>
        <Info nom={t('commandes.zone')}>{c.zoneLivraison ?? '—'}</Info>
        <Info nom={t('commandes.frais')}>{formatFCFA(Number(c.fraisLivraison))}</Info>
        {c.note ? <Info nom={t('commandes.note')}>{c.note}</Info> : null}
        {c.expedieeLe ? <Info nom={t('commandes.expedieeLe')}>{quand(c.expedieeLe)}</Info> : null}
        {c.suiviLivraison ? <Info nom={t('commandes.suivi')}>{c.suiviLivraison}</Info> : null}
        {c.livreeLe ? <Info nom={t('commandes.livreeLe')}>{quand(c.livreeLe)}</Info> : null}
        <Info nom={t('commandes.cgv')}>{quand(c.cgvAccepteesLe)}</Info>
      </dl>
      {c.statut === 'payee' && c.expedition !== 'livree' ? (
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(evenement) => {
            evenement.preventDefault()
            avancer.mutate()
          }}
        >
          {c.expedition === 'a_preparer' ? (
            <Champ
              className="min-w-56 flex-1"
              libelle={t('commandes.suiviChamp')}
              aide={t('commandes.suiviAide')}
              maxLength={300}
              value={suivi}
              onChange={(e) => setSuivi(e.target.value)}
            />
          ) : null}
          <Bouton type="submit" disabled={avancer.isPending}>
            {t(c.expedition === 'a_preparer' ? 'commandes.expedier' : 'commandes.livrer')}
          </Bouton>
        </form>
      ) : null}
    </section>
  )
}

function DetailCommande({ numero, surFermer }: { numero: string; surFermer: () => void }) {
  const client = useQueryClient()
  const notifier = useNotifications()
  const [confirmer, setConfirmer] = useState(false)
  const detail = useQuery({
    queryKey: cles.commande(numero),
    queryFn: () => commandes.lire(numero),
  })
  const rembourser = useMutation({
    mutationFn: () => commandes.rembourser(numero, 'Remboursement demandé depuis l’admin'),
    onSuccess: ({ dejaFait }) => {
      notifier.succes(t(dejaFait ? 'commandes.dejaRemboursee' : 'commandes.remboursee'))
      void client.invalidateQueries({ queryKey: ['commandes'] })
      setConfirmer(false)
    },
    onError: (erreur) => notifier.erreur(messageErreur(erreur)),
  })
  const c = detail.data

  return (
    <>
      <BoiteDialogue ouverte surFermeture={surFermer} titre={numero} taille="large">
        {detail.isError ? (
          <EtatErreur erreur={detail.error} surReessai={() => void detail.refetch()} />
        ) : !c ? (
          <Squelette lignes={6} />
        ) : (
          <div className="space-y-6">
            <dl className={CADRE}>
              <Info nom={c.nom}>
                <a className="underline" href={`mailto:${c.email}`}>
                  {c.email}
                </a>
              </Info>
              <Info nom={t('commandes.filtreStatut')}>{t(`commandes.statut.${c.statut}`)}</Info>
              <Info nom={t('commandes.total')}>{formatFCFA(Number(c.total))}</Info>
              <Info nom={t('commandes.payeeLe')}>{quand(c.payeeLe)}</Info>
            </dl>
            <section className="space-y-3">
              <h3 className="label-caps text-ink-700">{t('commandes.pieces')}</h3>
              <ul className="divide-y divide-sand-200 rounded-md border border-sand-200">
                {c.lignes.map((l) => (
                  <li
                    key={l.id}
                    className="flex items-center justify-between gap-3 p-3 text-caption"
                  >
                    <span className="text-ink-900">{l.libelle}</span>
                    <span className="text-ink-700">
                      ×{l.quantite} · {formatFCFA(Number(l.prixUnitaire))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <Livraison c={c} />
            {c.paiements.length > 0 ? (
              <section className="space-y-3">
                <h3 className="label-caps text-ink-700">{t('commandes.paiements')}</h3>
                <ul className="divide-y divide-sand-200 rounded-md border border-sand-200">
                  {c.paiements.map((p) => (
                    <li key={p.id} className="flex justify-between gap-3 p-3 text-caption">
                      <span className="text-ink-900">
                        {libellePaiement(p.statut)} · {formatFCFA(Number(p.montant))}
                      </span>
                      <span className="text-ink-700">{p.prestataire}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {/* Une commande fermée a pu être payée trop tard : elle se rembourse aussi (1.27.0 § 46). */}
            {c.statut !== 'rembourse' && c.paiements.some((p) => p.statut === 'succeeded') ? (
              <div className="flex justify-end">
                <Bouton variante="secondaire" onClick={() => setConfirmer(true)}>
                  {t('commandes.rembourser')}
                </Bouton>
              </div>
            ) : null}
          </div>
        )}
      </BoiteDialogue>
      <Confirmation
        ouverte={confirmer}
        titre={t('commandes.rembourserTitre')}
        objet={numero}
        consequence={t('commandes.rembourserTexte')}
        libelleConfirmer={t('commandes.rembourser')}
        danger
        surConfirmer={() => rembourser.mutate()}
        surAnnuler={() => setConfirmer(false)}
        enCours={rembourser.isPending}
      />
    </>
  )
}

function Filtre<T extends string>({
  id,
  libelle,
  valeur,
  options,
  prefixe,
  surChange,
}: {
  id: string
  libelle: string
  valeur: T | ''
  options: readonly T[]
  prefixe: string
  surChange: (valeur: T | '') => void
}) {
  return (
    <label className="space-y-1 text-caption text-ink-700" htmlFor={id}>
      {libelle}
      <select
        id={id}
        value={valeur}
        onChange={(e) => surChange(e.target.value as T | '')}
        className="block min-h-11 rounded-md border border-ink-500 bg-sand-50 px-3 text-ink-900"
      >
        <option value="">{t('commandes.tous')}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {t(`${prefixe}.${option}` as CleTraduction)}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Une commande payée se lit par sa livraison ; les autres par leur paiement. */
const etiquette = (c: CommandeResume) =>
  t(c.statut === 'payee' ? `commandes.expedition.${c.expedition}` : `commandes.statut.${c.statut}`)

export default function Commandes() {
  const [page, setPage] = useState(1)
  const [statut, setStatut] = useState<EtatCommande | ''>('')
  const [expedition, setExpedition] = useState<Expedition | ''>('')
  const [saisie, setSaisie] = useState('')
  const [ouvert, setOuvert] = useState<string | null>(null)
  const q = useDeferredValue(saisie.trim())
  const filtres = {
    page,
    pageSize: PAR_PAGE,
    ...(statut ? { statut } : {}),
    ...(expedition ? { expedition } : {}),
    ...(q ? { q } : {}),
  }
  const liste = useQuery({
    queryKey: cles.commandes(filtres),
    queryFn: () => commandes.lister(filtres),
    placeholderData: keepPreviousData,
  })
  const compteurs = useQuery({
    queryKey: cles.compteursCommandes(),
    queryFn: () => commandes.compteurs(),
  })
  const filtrer = (changer: () => void) => {
    changer()
    setPage(1)
  }

  return (
    <section className="space-y-6">
      <FilAriane elements={[{ libelle: t('menu.boutique') }, { libelle: t('commandes.titre') }]} />
      <TitrePage titre={t('commandes.titre')}>{t('commandes.titre')}</TitrePage>

      {compteurs.data ? (
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ['commandes.aPreparer', compteurs.data.commandesAPreparer],
              ['commandes.enAttente', compteurs.data.commandesEnAttente],
              ['commandes.payees', compteurs.data.commandesPayees],
              ['commandes.chiffre', formatFCFA(Number(compteurs.data.chiffreAffaires))],
            ] as const
          ).map(([cle, valeur]) => (
            <div key={cle} className="rounded-md border border-sand-200 bg-sand-100 p-4">
              <dt className="text-caption text-ink-700">{t(cle)}</dt>
              <dd className="text-heading-sm font-semibold text-ink-900">{valeur}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="flex flex-wrap items-end gap-3">
        <Champ
          className="min-w-56 flex-1"
          type="search"
          libelle={t('commandes.recherche')}
          placeholder={t('commandes.rechercheAide')}
          value={saisie}
          onChange={(e) => filtrer(() => setSaisie(e.target.value))}
        />
        <Filtre
          id="statut-commandes"
          libelle={t('commandes.filtreStatut')}
          valeur={statut}
          options={etatCommandeSchema.options}
          prefixe="commandes.statut"
          surChange={(v) => filtrer(() => setStatut(v))}
        />
        <Filtre
          id="expedition-commandes"
          libelle={t('commandes.filtreExpedition')}
          valeur={expedition}
          options={expeditionSchema.options}
          prefixe="commandes.expedition"
          surChange={(v) => filtrer(() => setExpedition(v))}
        />
      </div>

      {liste.isError ? (
        <EtatErreur erreur={liste.error} surReessai={() => void liste.refetch()} />
      ) : !liste.data ? (
        <Squelette lignes={6} />
      ) : liste.data.items.length === 0 ? (
        <p className="rounded-md border border-dashed border-sand-300 p-6 text-center text-body text-ink-700">
          {t(statut || expedition || q ? 'commandes.aucunResultat' : 'commandes.vide')}
        </p>
      ) : (
        <>
          <ul className="divide-y divide-sand-200 rounded-md border border-sand-200">
            {liste.data.items.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-label={`${c.numero} ${c.nom} · ${jour(c.creeLe)} ${formatFCFA(Number(c.total))} ${etiquette(c)}`}
                  onClick={() => setOuvert(c.numero)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left hover:bg-sand-100"
                >
                  <span>
                    <span className="block font-semibold text-ink-900">{c.numero}</span>
                    <span className="block text-caption text-ink-700">
                      {c.nom} · {jour(c.creeLe)}
                    </span>
                  </span>
                  <span className="flex items-center gap-3 text-caption">
                    <span className="font-semibold text-ink-900">
                      {formatFCFA(Number(c.total))}
                    </span>
                    <span className="rounded-full border border-sand-300 px-2 text-ink-700">
                      {etiquette(c)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3">
            <Bouton
              variante="secondaire"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              {t('commandes.precedente')}
            </Bouton>
            <span className="text-caption text-ink-700">
              {t('commandes.page')} {page} · {liste.data.total}
            </span>
            <Bouton
              variante="secondaire"
              disabled={page * PAR_PAGE >= liste.data.total}
              onClick={() => setPage((p) => p + 1)}
            >
              {t('commandes.suivante')}
            </Bouton>
          </div>
        </>
      )}

      {ouvert ? <DetailCommande numero={ouvert} surFermer={() => setOuvert(null)} /> : null}
    </section>
  )
}
