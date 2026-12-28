import { demandes } from '@/api/endpoints/audience'
import type { Demande, StatutDemande } from '@/api/schemas/audience'
import { peut } from '@/auth/permissions'
import type { Colonne } from '@/components/listes/TableauDonnees'
import { Alerte } from '@/components/ui/Alerte'
import { useFicheParAdresse } from '@/features/audience/fiche-par-adresse'
import { messageErreur } from '@/lib/message-erreur'
import FicheDemande from '@/features/audience/FicheDemande'
import { ListePage } from '@/features/gabarits/ListePage'
import { t, type CleTraduction } from '@/i18n/fr'
import type { Page, ParametresListe } from '@/api/schemas/communs'
import { formaterDate } from '@/lib/dates'

/** Une ligne de liste : la demande, avec ses pièces et son titre d'affichage. */
export type LigneDemande = Demande & { titre: string }

const colonnes = (surOuvrir: (d: LigneDemande) => void): Colonne<LigneDemande>[] => [
  {
    id: 'demande',
    entete: t('liste.demande'),
    principale: true,
    cellule: (d) => (
      <button
        type="button"
        onClick={() => surOuvrir(d)}
        aria-label={`${t('demande.ouvrir')} : ${d.nom}`}
        className="block w-full rounded-md text-left transition-colors duration-(--d-fast) hover:bg-sand-100 focus-visible:outline-2"
      >
        <p className="truncate font-semibold text-ink-900">{d.nom}</p>
        <p className="truncate text-caption text-ink-500">{d.email}</p>
        <p className="truncate text-body text-ink-700">
          {d.lignes.map((l) => l.libelle).join(', ')}
        </p>
      </button>
    ),
  },
  {
    id: 'statut',
    entete: t('liste.statut'),
    cellule: (d) => (
      <span className="font-semibold text-ink-900">{t(`statut.${d.statut}` as CleTraduction)}</span>
    ),
  },
  {
    id: 'creeLe',
    entete: t('message.recusLe'),
    tri: 'creeLe',
    cellule: (d) => formaterDate(d.creeLe),
  },
]

export default function ListeDemandes() {
  const { fiche, erreur, ouvrir, fermer } = useFicheParAdresse<Demande>('demandes', demandes.lire)
  const charger = async (
    parametres: ParametresListe,
    propres: Record<string, string | undefined>,
  ): Promise<Page<LigneDemande>> => {
    const page = await demandes.lister({
      page: parametres.page,
      pageSize: parametres.pageSize,
      statut: parametres.statut as StatutDemande | undefined,
      createur: propres.createur,
      q: parametres.q,
    })
    return { ...page, items: page.items.map((d) => ({ ...d, titre: d.nom })) }
  }

  return (
    <>
      <ListePage<LigneDemande>
        titre={t('menu.demandes')}
        ressource="demandes"
        colonnes={colonnes(ouvrir)}
        charger={charger}
        triParDefaut="-creeLe"
        statuts={['nouvelle', 'en_cours', 'conclue', 'annulee']}
        filtreCreateur
        actionsGroupees={[
          {
            id: 'enCours',
            libelle: t('demande.actionEnCours'),
            autorisee: (compte) => peut(compte, 'modifier', 'demandes'),
            executer: async (d) => {
              if (d.statut !== 'nouvelle') {
                throw new Error('Seule une demande nouvelle peut être prise en charge.')
              }
              await demandes.modifier(d.id, { statut: 'en_cours', version: d.version })
            },
            confirmation: {
              titre: t('demande.actionEnCoursTitre'),
              consequence: t('demande.actionEnCoursTexte'),
            },
          },
        ]}
      />
      {erreur ? <Alerte ton="erreur">{messageErreur(erreur)}</Alerte> : null}
      {fiche ? <FicheDemande key={fiche.id} demande={fiche} surFermer={fermer} /> : null}
    </>
  )
}
