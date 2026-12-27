import { http, HttpResponse } from 'msw'
import { autoriser } from '@/api/mocks/garde'
import { magasin } from '@/api/mocks/magasin'
import { API, erreur } from '@/api/mocks/reponses'
import type { CommandeDetail, Expedition } from '@/api/schemas/commandes'

/** Commandes (contrat 1.14.0 § 31.5, 1.28.0 § 47) : les mêmes refus que le back end. */
const trouver = (numero: unknown) => magasin.commandes.find((c) => c.numero === numero)
const absente = () => erreur(404, 'NON_TROUVE', 'Commande introuvable.')

const avancer = (chemin: string, depuis: Expedition, vers: Expedition) =>
  http.post(`${API}/commandes/:numero/${chemin}`, async ({ request, params }) => {
    const garde = autoriser(request, 'modifier', 'commandes')
    if (!garde.ok) return garde.reponse
    const c = trouver(params.numero)
    if (!c) return absente()
    if (c.statut !== 'payee' || c.expedition !== depuis)
      return erreur(422, 'TRANSITION_INTERDITE', 'Cette commande n’est pas prête pour cette étape.')
    const { suivi } = (await request.json()) as { suivi?: string }
    c.expedition = vers
    if (vers === 'expediee') {
      c.expedieeLe = new Date().toISOString()
      c.suiviLivraison = suivi ?? null
    } else c.livreeLe = new Date().toISOString()
    return HttpResponse.json({ expedition: vers })
  })

export const handlersCommandes = [
  http.get(`${API}/commandes-compteurs`, ({ request }) => {
    const garde = autoriser(request, 'lire', 'commandes')
    if (!garde.ok) return garde.reponse
    const payees = magasin.commandes.filter((c) => c.statut === 'payee')
    return HttpResponse.json({
      commandesEnAttente: magasin.commandes.filter((c) => c.statut === 'en_attente').length,
      commandesPayees: payees.length,
      commandesAPreparer: payees.filter((c) => c.expedition === 'a_preparer').length,
      chiffreAffaires: String(payees.reduce((total, c) => total + Number(c.total), 0)),
    })
  }),
  http.get(`${API}/commandes`, ({ request }) => {
    const garde = autoriser(request, 'lire', 'commandes')
    if (!garde.ok) return garde.reponse
    const url = new URL(request.url).searchParams
    const [statut, expedition] = [url.get('statut'), url.get('expedition')]
    const q = url.get('q')?.toLowerCase() ?? ''
    const page = Number(url.get('page') ?? 1)
    const pageSize = Number(url.get('pageSize') ?? 20)
    const items = magasin.commandes.filter(
      (c) =>
        (!statut || c.statut === statut) &&
        (!expedition || (c.statut === 'payee' && c.expedition === expedition)) &&
        `${c.numero} ${c.nom} ${c.email}`.toLowerCase().includes(q),
    )
    return HttpResponse.json({
      items: items.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      total: items.length,
      totalPages: Math.ceil(items.length / pageSize),
    })
  }),
  http.get(`${API}/commandes/:numero`, ({ request, params }) => {
    const garde = autoriser(request, 'lire', 'commandes')
    if (!garde.ok) return garde.reponse
    const c = trouver(params.numero)
    return c ? HttpResponse.json(c) : absente()
  }),
  avancer('expedier', 'a_preparer', 'expediee'),
  avancer('livrer', 'expediee', 'livree'),
  http.post(`${API}/commandes/:numero/rembourser`, ({ request, params }) => {
    const garde = autoriser(request, 'modifier', 'commandes')
    if (!garde.ok) return garde.reponse
    const c = trouver(params.numero)
    if (!c) return absente()
    const dejaFait = c.statut === 'rembourse'
    if (!dejaFait && !c.paiements.some((p) => p.statut === 'succeeded'))
      return erreur(422, 'TRANSITION_INTERDITE', 'Aucun paiement à rembourser.')
    c.statut = 'rembourse'
    return HttpResponse.json({ statut: 'rembourse', dejaFait })
  }),
]

/** Une commande d'exemple, pour les tests et le développement. */
export function commandeExemple(champs: Partial<CommandeDetail> = {}): CommandeDetail {
  const id = crypto.randomUUID()
  return {
    id,
    numero: 'PE-EXEMPLE-1',
    statut: 'payee',
    total: '23000.00',
    devise: 'XOF',
    nom: 'Exemple Client',
    email: 'client@exemple.test',
    fournisseur: 'simulation',
    creeLe: '2026-12-01T10:00:00.000Z',
    payeeLe: '2026-12-01T10:02:00.000Z',
    expedition: 'a_preparer',
    telephone: '+225 07 00 00 00 00',
    adresse: 'Exemple : rue des Jardins',
    ville: 'Abidjan',
    zoneLivraison: 'Exemple : Abidjan',
    fraisLivraison: '3000.00',
    retrait: false,
    note: '',
    suiviLivraison: null,
    cgvAccepteesLe: '2026-12-01T10:00:00.000Z',
    expedieeLe: null,
    livreeLe: null,
    lignes: [
      {
        id: crypto.randomUUID(),
        commandeId: id,
        varianteId: crypto.randomUUID(),
        quantite: 2,
        prixUnitaire: '10000.00',
        libelle: 'Exemple : pendentif',
        createurId: crypto.randomUUID(),
        commissionTaux: '0',
        statutExpedition: 'a_preparer',
      },
    ],
    paiements: [
      {
        id: crypto.randomUUID(),
        commandeId: id,
        prestataire: 'simulation',
        referenceExterne: 'TX-EXEMPLE',
        montant: '23000.00',
        statut: 'succeeded',
        payeLe: '2026-12-01T10:02:00.000Z',
      },
    ],
    ...champs,
  }
}
