import { ACHAT_ACTIF, ZONES_LIVRAISON } from '@/acces/site'
import { useEffect, useRef, useState } from 'react'
import { lireProduitFrais } from '@/api/commerceFrais'
import { Link, useNavigate } from 'react-router'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useSeo } from '@/hooks/useSeo'
import { useLangue } from '@/i18n/contexteLangue'
import { usePanier } from '@/lib/panier-contexte'
import { creerCommande, type CommandeCreee } from '@/api/commandes'
import { formatFCFA } from '@/lib/format'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Field'

/**
 * Panier et passage de commande (contrat 1.14.0). Le total affiché est indicatif :
 * l'API recalcule le montant depuis la base au moment de la création. Aucun paiement
 * n'est demandé ici — la redirection vers Wave intervient après création de la commande.
 */
export default function CommandePage() {
  const { t, l, langue } = useLangue()
  const { lignes, nombre, totalIndicatif, retirer, changerQuantite, vider, actualiserPrix } = usePanier()
  const naviguer = useNavigate()
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const [telephone, setTelephone] = useState('')
  const [zoneId, setZoneId] = useState(ZONES_LIVRAISON.length === 1 ? ZONES_LIVRAISON[0].id : '')
  const [adresse, setAdresse] = useState('')
  const [ville, setVille] = useState('')
  const [note, setNote] = useState('')
  const [cgv, setCgv] = useState(false)
  // Une même commande renvoyée après une coupure garde sa clé ; un contenu changé en prend une autre.
  const envoiPrecedent = useRef({ cle: '', contenu: '' })
  const zone = ZONES_LIVRAISON.find((z) => z.id === zoneId)
  const indisponible = lignes.some((ligne) => ligne.prixIndicatif == null)

  useSeo({
    title: l({ fr: 'Votre panier · Edja Shop', en: 'Your basket · Edja Shop' }),
    description: l({ fr: 'Finalisez votre commande d’objets Edja Shop.', en: 'Complete your Edja Shop order.' }),
    indexable: false,
  })

  // Les prix du panier datent de l'ajout : relus à l'ouverture de la page.
  const slugs = [...new Set(lignes.map((l) => l.slug))].join(',')
  useEffect(() => {
    if (!ACHAT_ACTIF || !slugs) return
    for (const slug of slugs.split(','))
      void lireProduitFrais(slug).then((lu) => {
        if (lu !== undefined) actualiserPrix(slug, lu?.commerce)
      })
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- une lecture par contenu du panier
  }, [slugs])

  async function soumettre(evenement: React.FormEvent) {
    evenement.preventDefault()
    if (lignes.length === 0 || indisponible) return
    setEnvoi(true)
    setErreur('')
    const coordonnees = {
      client: { nom, email, telephone },
      livraison: { zoneId, adresse, ville, note },
      cgvAcceptees: cgv,
    }
    const contenu = JSON.stringify([lignes, coordonnees])
    if (envoiPrecedent.current.contenu !== contenu)
      envoiPrecedent.current = { cle: `commande-${crypto.randomUUID()}`, contenu }
    try {
      const commande: CommandeCreee = await creerCommande(
        lignes,
        coordonnees,
        langue,
        envoiPrecedent.current.cle,
      )
      vider()
      // En simulation, aucun prestataire externe n'est contacté : on ouvre le suivi public.
      // En production, c'est Wave qui fournit l'URL de paiement à ouvrir par le navigateur.
      if (commande.fournisseur === 'simulation') {
        naviguer(`/commande/${commande.numero}?jeton=${encodeURIComponent(commande.jeton)}`)
      } else {
        window.location.href = commande.waveLaunchUrl
      }
    } catch (e) {
      setErreur(e instanceof Error ? e.message : l({ fr: 'Une erreur est survenue.', en: 'Something went wrong.' }))
    } finally {
      setEnvoi(false)
    }
  }

  // Le parcours d'achat est grisé tant que le prestataire de paiement n'est pas branché.
  // Le code reste en place : remettre ACHAT_ACTIF à true réactive toute la page.
  if (!ACHAT_ACTIF) {
    return (
      <Section tone="light" padded={false} className="pt-32 pb-20 lg:pt-44 lg:pb-28">
        <Container className="max-w-3xl space-y-6">
          <Eyebrow>Edja Shop</Eyebrow>
          <h1 className="font-display uppercase text-display-lg text-ink-500">
            {t('achat.bientot')}
          </h1>
          <p className="max-w-2xl text-body-lg text-ink-700">{t('achat.indisponible')}</p>
          <Button to="/boutique" variant="dark">
            {l({ fr: 'Découvrir la collection', en: 'Explore the collection' })}
          </Button>
        </Container>
      </Section>
    )
  }

  return (
    <Section tone="light" padded={false} className="pt-32 pb-20 lg:pt-44 lg:pb-28">
      <Container className="max-w-5xl space-y-10">
        <div className="space-y-4">
          <Eyebrow>Edja Shop</Eyebrow>
          <h1 className="font-display uppercase text-display-lg">
            {l({ fr: 'Votre panier', en: 'Your basket' })}
          </h1>
        </div>

        {lignes.length === 0 ? (
          <div className="space-y-6 rounded-xl border border-sand-200 bg-sand-100 p-8">
            <p className="text-body text-ink-700">
              {l({ fr: 'Votre panier est vide.', en: 'Your basket is empty.' })}
            </p>
            <Button to="/boutique" variant="dark">
              {l({ fr: 'Découvrir la collection', en: 'Explore the collection' })}
            </Button>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-4">
              <ul className="divide-y divide-sand-200 rounded-xl border border-sand-200">
                {lignes.map((ligne) => (
                  <li key={ligne.varianteId} className="flex flex-wrap items-center gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/boutique/${ligne.slug}`}
                        className="font-semibold text-ink-900 hover:underline"
                      >
                        {ligne.nom}
                      </Link>
                      {ligne.option ? (
                        <p className="text-caption text-ink-700">{ligne.option}</p>
                      ) : null}
                      <p className="text-caption text-ink-500">
                        {ligne.prixIndicatif != null
                          ? formatFCFA(ligne.prixIndicatif)
                          : l({ fr: 'N’est plus disponible', en: 'No longer available' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`${l({ fr: 'Diminuer la quantité', en: 'Decrease quantity' })} : ${ligne.nom}`}
                        disabled={ligne.quantite <= 1}
                        onClick={() => changerQuantite(ligne.varianteId, ligne.quantite - 1)}
                        className="inline-flex min-h-11 items-center px-2 disabled:opacity-40"
                      >
                        <Minus aria-hidden className="size-4" />
                      </button>
                      <span aria-live="polite" className="min-w-6 text-center">{ligne.quantite}</span>
                      <button
                        type="button"
                        aria-label={`${l({ fr: 'Augmenter la quantité', en: 'Increase quantity' })} : ${ligne.nom}`}
                        onClick={() => changerQuantite(ligne.varianteId, ligne.quantite + 1)}
                        className="inline-flex min-h-11 items-center px-2"
                      >
                        <Plus aria-hidden className="size-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`${l({ fr: 'Retirer', en: 'Remove' })} ${ligne.nom}`}
                      onClick={() => retirer(ligne.varianteId)}
                      className="inline-flex min-h-11 items-center text-clay-700"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="text-caption text-ink-500">
                {nombre} {l(nombre > 1 ? { fr: 'articles', en: 'items' } : { fr: 'article', en: 'item' })}
              </p>
            </div>

            <form onSubmit={soumettre} className="space-y-5 rounded-xl border border-sand-200 bg-sand-100 p-6">
              <h2 className="label-caps text-ink-700">
                {l({ fr: 'Vos coordonnées', en: 'Your details' })}
              </h2>
              <Input
                id="commande-nom"
                label={l({ fr: 'Votre nom', en: 'Your name' })}
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
                autoComplete="name"
              />
              <Input
                id="commande-email"
                label={l({ fr: 'Votre e-mail', en: 'Your email' })}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <Input
                id="commande-telephone"
                label={l({ fr: 'Votre téléphone', en: 'Your phone' })}
                hint={l({ fr: 'Pour organiser la livraison.', en: 'To arrange delivery.' })}
                type="tel"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                required
                autoComplete="tel"
              />

              <fieldset className="space-y-3 border-t border-sand-200 pt-5">
                <legend className="label-caps text-ink-700">
                  {l({ fr: 'Livraison', en: 'Delivery' })}
                </legend>
                {ZONES_LIVRAISON.map((z) => (
                  <label
                    key={z.id}
                    className="flex min-h-11 cursor-pointer items-start gap-3 text-body text-ink-900"
                  >
                    <input
                      type="radio"
                      name="zone"
                      required
                      checked={z.id === zoneId}
                      onChange={() => setZoneId(z.id)}
                      className="mt-1 size-5 shrink-0 accent-clay-600"
                    />
                    <span className="min-w-0 flex-1">
                      {z.nom[langue] || z.nom.fr}
                      {z.delai?.fr ? (
                        <span className="block text-caption text-ink-500">
                          {z.delai[langue] || z.delai.fr}
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 font-semibold">
                      {z.frais === 0 ? l({ fr: 'Gratuit', en: 'Free' }) : formatFCFA(z.frais)}
                    </span>
                  </label>
                ))}
              </fieldset>
              {zone && !zone.retrait ? (
                <>
                  <Input
                    id="commande-adresse"
                    label={l({ fr: 'Adresse', en: 'Address' })}
                    hint={l({
                      fr: 'Quartier, rue, repère utile au livreur.',
                      en: 'District, street, any landmark for the courier.',
                    })}
                    value={adresse}
                    onChange={(e) => setAdresse(e.target.value)}
                    required
                    minLength={5}
                    maxLength={300}
                    autoComplete="street-address"
                  />
                  <Input
                    id="commande-ville"
                    label={l({ fr: 'Ville', en: 'City' })}
                    value={ville}
                    onChange={(e) => setVille(e.target.value)}
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="address-level2"
                  />
                </>
              ) : null}
              <Textarea
                id="commande-note"
                label={l({ fr: 'Une précision ? (facultatif)', en: 'Anything to add? (optional)' })}
                rows={2}
                maxLength={500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />

              <dl className="space-y-2 border-t border-sand-200 pt-4 text-body text-ink-700">
                <div className="flex justify-between gap-4">
                  <dt>{l({ fr: 'Pièces', en: 'Pieces' })}</dt>
                  <dd>{formatFCFA(totalIndicatif)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>{l({ fr: 'Livraison', en: 'Delivery' })}</dt>
                  <dd>{zone ? formatFCFA(zone.frais) : '—'}</dd>
                </div>
                <div className="flex justify-between gap-4 font-semibold text-ink-900">
                  <dt>Total</dt>
                  <dd>{formatFCFA(totalIndicatif + (zone?.frais ?? 0))}</dd>
                </div>
              </dl>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 text-caption text-ink-700">
                <input
                  type="checkbox"
                  required
                  checked={cgv}
                  onChange={(e) => setCgv(e.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-clay-600"
                />
                <span>
                  {l({ fr: 'J’accepte les ', en: 'I accept the ' })}
                  <Link
                    to="/cgv"
                    target="_blank"
                    className="font-semibold text-clay-600 underline underline-offset-4"
                  >
                    {l({ fr: 'conditions générales de vente', en: 'terms of sale' })}
                  </Link>
                  .
                </span>
              </label>
              <p className="text-caption text-ink-500">
                {l({
                  fr: 'Le paiement se fait à l’étape suivante, chez Wave.',
                  en: 'You pay at the next step, with Wave.',
                })}
              </p>
              {indisponible ? (
                <p role="alert" className="text-caption font-semibold text-clay-700">
                  {l({
                    fr: 'Retirez les pièces qui ne sont plus disponibles pour continuer.',
                    en: 'Remove the pieces that are no longer available to continue.',
                  })}
                </p>
              ) : null}
              {erreur ? <p role="alert" className="text-caption font-semibold text-clay-700">{erreur}</p> : null}
              <Button type="submit" variant="primary" className="w-full" disabled={envoi || indisponible}>
                {envoi ? l({ fr: 'Envoi…', en: 'Sending…' }) : l({ fr: 'Continuer vers le paiement', en: 'Continue to payment' })}
              </Button>
            </form>
          </div>
        )}
      </Container>
    </Section>
  )
}
