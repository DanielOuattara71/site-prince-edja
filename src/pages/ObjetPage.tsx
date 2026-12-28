import { ACHAT_ACTIF, type Libelle } from '@/acces/site'
import type { Bijou } from '@/types'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react'
import { useJsonLd, useSeo } from '@/hooks/useSeo'
import { useCommerceFrais } from '@/api/commerceFrais'
import { schemaProduit } from '@/lib/schemaProduit'
import { descriptionObjet } from '@/lib/descriptions'
import { rafraichir, useEtatDonnees, useVerificationAbsence } from '@/api/rafraichissement'
import { ErreurBoutique, FicheSquelette } from '@/components/shop/EtatsBoutique'
import { useDemande } from '@/lib/demande'
import { achetable, usePanier, nomVariante } from '@/lib/panier-contexte'
import { useLangue } from '@/i18n/contexteLangue'
import { LIVRES, PIECES, cultureBijou, histoireBijou, nomBijou } from '@/acces/boutique'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { VisuelPiece } from '@/components/shop/VisuelPiece'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { Devoile } from '@/components/motion/Devoile'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { cn } from '@/lib/cn'
import { introDelay } from '@/lib/motion'
import { formatFCFA } from '@/lib/format'

/** La pièce d'avant (petite) ou d'après (grande). Pas une carte : ce trajet n'a pas de rideau. */
function Voisine({ piece, sens }: { piece: Bijou; sens: 'precedente' | 'suivante' }) {
  const { l, langue } = useLangue()
  const suivante = sens === 'suivante'
  const nom = nomBijou(piece, langue)

  return (
    <Link
      to={`/boutique/${piece.slug}`}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600"
    >
      <Devoile
        rang={suivante ? 1 : 0}
        rond={l({ fr: 'Voir la pièce', en: 'View the piece' })}
        className={cn('aspect-4/5', suivante && 'lg:aspect-square')}
      >
        <VisuelPiece
          piece={piece}
          alt=""
          sizes={suivante ? '(max-width: 1023px) 50vw, 50vw' : '(max-width: 1023px) 50vw, 25vw'}
          className="transition-transform duration-(--d-reveal) ease-expo group-hover:scale-[1.03]"
        />
      </Devoile>
      <span className="mt-3 flex flex-wrap items-center justify-between gap-x-3 text-body">
        <span className="font-bold text-ink-900">{nom}</span>
        <span className="flex items-center gap-2 font-medium text-ink-700">
          {!suivante && <ArrowLeft aria-hidden className="size-4 shrink-0" />}
          {suivante ? l({ fr: 'Suivante', en: 'Next' }) : l({ fr: 'Précédente', en: 'Previous' })}
          {suivante && <ArrowRight aria-hidden className="size-4 shrink-0" />}
        </span>
      </span>
      <span className="text-caption text-ink-500">
        {[piece.numero, cultureBijou(piece, langue)].filter(Boolean).join(' · ')}
      </span>
    </Link>
  )
}

/**
 * Fiche d'une pièce, sur le modèle de la maquette choisie par le client (27/12/2026).
 *
 * 1. Les photos à gauche ; à droite, dans une colonne qui suit le défilement : le nom, seul titre
 *    géant de la page, le prix, l'histoire, la quantité et le bouton sur une ligne, puis les
 *    détails que la maison a remplis.
 * 2. Le récit enchaîne par numéro (« précédente / suivante ») : la collection se lit comme un
 *    album.
 */
export default function ObjetPage() {
  const { objet: slug } = useParams<{ objet: string }>()
  const donnees = useEtatDonnees()
  // Les livres sont des produits d'Edja Shop comme les bijoux : leur carte mène ici aussi.
  const collection = PIECES.some((item) => item.slug === slug) ? PIECES : LIVRES
  const objet = collection.find((item) => item.slug === slug)
  const { t, l, langue } = useLangue()
  const { present, basculer, preciser } = useDemande()
  const { ajouter } = usePanier()
  const choisi = objet ? present(objet.slug) : false

  const [ajoute, setAjoute] = useState(false)
  const [quantite, setQuantite] = useState(1)
  const [varianteId, setVarianteId] = useState('')

  // Une pièce publiée depuis l'ouverture de l'onglet : on la cherche avant de dire « introuvable ».
  const enAttente = useVerificationAbsence(!objet, langue)

  useSeo({
    title: objet
      ? `${nomBijou(objet, langue)} · Edja Shop`
      : enAttente
        ? 'Edja Shop'
        : 'Objet introuvable · Edja Shop',
    description: objet ? descriptionObjet(objet) : undefined,
    indexable: Boolean(objet),
    image: objet?.image,
  })

  // Prix et stock relus à l'ouverture de la fiche, sans passer par le cache des pages.
  const commerce = useCommerceFrais(objet)
  useJsonLd(objet ? schemaProduit(objet, commerce) : null)

  if (enAttente) {
    return (
      <Section tone="light" padded={false}>
        <Container>
          <FicheSquelette />
        </Container>
      </Section>
    )
  }

  if (!objet) {
    return (
      <Section tone="light" padded={false} className="pt-32 pb-20 lg:pt-44 lg:pb-28">
        <Container>
          <div className="space-y-4">
            <h1 className="font-display uppercase text-display-lg">
              {l({ fr: 'Objet introuvable.', en: 'Piece not found.' })}
            </h1>
            <Button to="/boutique" variant="dark">
              {l({ fr: 'Retour à la collection', en: 'Back to the collection' })}
            </Button>
          </div>
        </Container>
      </Section>
    )
  }

  const aJour = { ...objet, commerce }
  // Plusieurs tailles ou matières : chacune a son prix et son stock.
  const variantes = (commerce?.variantes.length ?? 0) > 1 ? (commerce?.variantes ?? []) : []
  const variante = variantes.find((v) => v.id === varianteId) ?? variantes.find((v) => v.disponible)
  // La demande porte la version et la quantité affichées, même changées après l'ajout.
  const choix = (v = variante, nombre = quantite) => ({
    quantite: nombre,
    ...(v ? { varianteId: v.id, libelle: nomVariante(v) } : {}),
  })
  const changerQuantite = (nombre: number) => {
    setQuantite(nombre)
    if (choisi) preciser(objet.slug, choix(variante, nombre))
  }
  const prix = variante ? variante.prix : (commerce?.prix ?? null)
  const ancienPrix = variante ? variante.ancienPrix : (commerce?.ancienPrix ?? null)
  const promo = prix != null && ancienPrix != null && ancienPrix > prix
  const galerie = commerce?.galerie ?? []

  // Le fil du récit suit l'ordre des numéros ('01' → '10' se classe sans conversion),
  // et tourne en boucle : la dernière pièce ramène à la première, comme un album.
  // Un livre enchaîne sur les livres, un bijou sur les bijoux.
  const parNumero = [...collection].sort((a, b) => a.numero.localeCompare(b.numero))
  const position = parNumero.findIndex((piece) => piece.slug === objet.slug)
  const precedente = parNumero[(position - 1 + parNumero.length) % parNumero.length]
  const suivante = parNumero[(position + 1) % parNumero.length]

  // Le module d'attente ne tient la place que pendant l'absence : il s'efface
  // dès que la maison fournit prix confirmé, créateur ou matières.
  const ficheAttendue =
    !commerce?.prixConfirme && !commerce?.createur && !(commerce?.matieres?.length ?? 0)

  const epuise = commerce?.disponible === false
  const achat = ACHAT_ACTIF && achetable(aJour) && prix != null

  const visuels = [objet.image, ...galerie]
  const createur = commerce?.createur
  const livre = commerce?.livre
  const details: [Libelle, string][] = (
    [
      [{ fr: 'Numéro', en: 'Number' }, objet.numero],
      [{ fr: 'Culture', en: 'Culture' }, cultureBijou(objet, langue)],
      [
        { fr: 'Créateur', en: 'Maker' },
        [createur?.nom, createur?.ville, createur?.pays].filter(Boolean).join(' · '),
      ],
      [{ fr: 'Matière', en: 'Material' }, (commerce?.matieres ?? []).join(', ')],
      [
        { fr: 'Atelier', en: 'Workshop' },
        [commerce?.atelier, commerce?.village].filter(Boolean).join(' · '),
      ],
      [
        { fr: 'Poids', en: 'Weight' },
        commerce?.poids ? `${commerce.poids.toLocaleString(langue)} g` : '',
      ],
      [
        { fr: 'Édition', en: 'Edition' },
        commerce?.edition ? `${commerce.edition.numero} / ${commerce.edition.total}` : '',
      ],
      [{ fr: 'Auteur', en: 'Author' }, livre?.auteur ?? ''],
      [{ fr: 'Éditeur', en: 'Publisher' }, livre?.editeur ?? ''],
      [{ fr: 'Parution', en: 'Published' }, livre?.annee?.toString() ?? ''],
      [{ fr: 'Pages', en: 'Pages' }, livre?.pages?.toString() ?? ''],
      [{ fr: 'ISBN', en: 'ISBN' }, livre?.isbn ?? ''],
    ] satisfies [Libelle, string][]
  ).filter(([, valeur]) => valeur)

  return (
    <>
      {donnees.erreur ? (
        <Container>
          <ErreurBoutique onReessayer={() => void rafraichir(langue)} />
        </Container>
      ) : null}
      {/* La pièce : ses photos à gauche, tout ce qui sert la décision à droite, dans une colonne
          qui reste à l'écran pendant que les photos défilent (maquette du 27/12/2026). */}
      <Section
        tone="light"
        padded={false}
        container={false}
        className="marge-large pt-16 pb-24 lg:pt-22 lg:pb-40"
      >
        <div className="grid items-start gap-x-5 gap-y-6 md:grid-cols-12">
          {/* Sur téléphone, les photos défilent de côté, bord à bord. */}
          <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] md:col-span-7 md:mx-0 md:grid md:gap-5 md:overflow-visible [&::-webkit-scrollbar]:hidden">
            {visuels.map((src, index) => (
              <Devoile
                key={src}
                retard={index === 0 ? introDelay() + 0.22 : 0}
                className={cn(
                  'aspect-4/5 shrink-0 snap-start md:w-full',
                  visuels.length > 1 ? 'w-[88%]' : 'w-full',
                )}
              >
                <VisuelPiece
                  piece={objet}
                  image={src}
                  prioritaire={index === 0}
                  sizes="(max-width: 767px) 100vw, 58vw"
                  alt={
                    index === 0
                      ? `${nomBijou(objet, langue)}, pièce d’Edja Shop`
                      : `${nomBijou(objet, langue)}, visuel supplémentaire`
                  }
                />
              </Devoile>
            ))}
          </div>

          <div className="min-w-0 md:sticky md:top-24 md:col-span-5 lg:col-span-4 lg:col-start-9">
            {/* Au premier plan : le masque du titre géant remonte sur lui et prenait le clic. */}
            <Link
              to="/boutique"
              className="group relative z-10 inline-flex min-h-11 items-center gap-2 text-button font-semibold text-ink-900"
            >
              <ArrowLeft
                aria-hidden
                className="size-4 shrink-0 transition-transform duration-(--d-fast) group-hover:-translate-x-1"
              />
              {l({ fr: 'Retour à Edja Shop', en: 'Back to Edja Shop' })}
            </Link>

            <TitrePlein
              texte={nomBijou(objet, langue)}
              point
              lignes={4}
              className="mt-2 [--corps-max:10.5rem]"
            />

            <p className="mt-5 flex flex-wrap gap-x-3 text-heading-sm font-semibold text-ink-900">
              {prix != null && commerce?.prixConfirme ? (
                <>
                  {promo && (
                    <span className="text-ink-500 line-through">{formatFCFA(ancienPrix)}</span>
                  )}
                  <span className={promo ? 'text-promo-500' : undefined}>{formatFCFA(prix)}</span>
                </>
              ) : (
                t('demande.surDemande')
              )}
            </p>

            <p className="mt-3 text-balance font-quote text-heading-sm italic text-ink-700">
              {histoireBijou(objet, langue)}
            </p>

            {variantes.length > 0 ? (
              <fieldset className="mt-7 space-y-3">
                <legend className="label-caps text-ink-500">
                  {l({ fr: 'Choisir une version', en: 'Choose a version' })}
                </legend>
                <div className="flex flex-wrap gap-3">
                  {variantes.map((v) => (
                    <label
                      key={v.id}
                      className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-sand-300 px-4 text-body text-ink-900 transition-colors has-checked:border-ink-900 has-checked:bg-ink-900 has-checked:text-cream-100 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-clay-600 has-disabled:cursor-not-allowed has-disabled:text-ink-500 has-disabled:line-through"
                    >
                      <input
                        type="radio"
                        name="variante"
                        className="sr-only"
                        checked={variante?.id === v.id}
                        disabled={!v.disponible}
                        onChange={() => {
                          setVarianteId(v.id)
                          setAjoute(false)
                          if (choisi) preciser(objet.slug, choix(v))
                        }}
                      />
                      {nomVariante(v)}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {/* L'action. La règle d'honnêteté dure : sans prix confirmé, sans matière, sans
                créateur, la commande cède la place à la promesse. */}
            <div className="mt-7 flex gap-2 xl:gap-3">
              <div className="flex shrink-0 items-center rounded-full border border-ink-900 text-ink-900">
                <button
                  type="button"
                  onClick={() => changerQuantite(Math.max(1, quantite - 1))}
                  disabled={quantite <= 1}
                  aria-label={l({ fr: 'Diminuer la quantité', en: 'Decrease quantity' })}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:text-ink-500"
                >
                  <Minus aria-hidden className="size-4" />
                </button>
                {/* Annoncée à chaque changement : les boutons seuls ne disent pas le résultat. */}
                <span aria-live="polite" className="min-w-5 text-center text-body font-bold">
                  <span className="sr-only">{l({ fr: 'Quantité : ', en: 'Quantity: ' })}</span>
                  {quantite}
                </span>
                <button
                  type="button"
                  onClick={() => changerQuantite(Math.min(9, quantite + 1))}
                  aria-label={l({ fr: 'Augmenter la quantité', en: 'Increase quantity' })}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-full"
                >
                  <Plus aria-hidden className="size-4" />
                </button>
              </div>
              {!ficheAttendue && !epuise && (
                <Button
                  variant="primary"
                  magnetic={false}
                  className="min-w-0 flex-1 px-2"
                  onClick={() => {
                    if (!achat) return basculer(objet, choix())
                    ajouter(aJour, quantite, variante?.id)
                    setAjoute(true)
                  }}
                >
                  {!achat
                    ? choisi
                      ? t('demande.retirer')
                      : t('carte.ajouter')
                    : ajoute
                      ? l({ fr: 'Ajouté au panier', en: 'Added to basket' })
                      : l({ fr: 'Ajouter au panier', en: 'Add to basket' })}
                </Button>
              )}
            </div>

            {ficheAttendue ? (
              <div className="mt-6">
                <div className="relative isolate overflow-hidden rounded-xl border border-sand-300 bg-sand-100">
                  <AfricanPattern
                    motif="cauri-africain"
                    opacite={0.07}
                    className="-bottom-8 -right-8 h-32 w-44"
                  />
                  <div className="relative z-10 space-y-3 p-6">
                    <p className="label-caps text-clay-600">
                      {l({
                        fr: 'La fiche arrive de l’atelier',
                        en: 'The specs card arrives from the workshop',
                      })}
                    </p>
                    <p className="text-body text-ink-700">
                      {l({
                        fr: 'Matières, dimensions, entretien, origine, créateur, délais, frais, retours et taxes : rien n’est affiché tant que la maison ne l’a pas fourni et validé — une provenance inventée engagerait la maison.',
                        en: 'Materials, dimensions, care, origin, maker, lead times, fees, returns and taxes: nothing is displayed until the house provides and validates it — an invented provenance would commit the house.',
                      })}
                    </p>
                    <Link
                      to="/contact"
                      className="inline-flex min-h-11 items-center text-caption font-semibold text-clay-600 underline-offset-4 transition-colors hover:text-clay-700 hover:underline"
                    >
                      {l({
                        fr: 'Poser une question sur cette pièce',
                        en: 'Ask about this piece',
                      })}
                    </Link>
                  </div>
                </div>
              </div>
            ) : epuise ? (
              <p className="mt-5 text-heading-sm font-semibold text-promo-500">
                {l({ fr: 'Rupture de stock', en: 'Sold out' })}
              </p>
            ) : achat ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Button to="/commande" variant="dark" magnetic={false}>
                  {l({ fr: 'Voir le panier', en: 'View basket' })}
                </Button>
                <button
                  type="button"
                  onClick={() => basculer(objet, choix())}
                  className="inline-flex min-h-11 cursor-pointer items-center text-caption font-semibold text-clay-600 underline-offset-4 hover:underline"
                >
                  {choisi ? t('demande.retirer') : t('carte.ajouter')}
                </button>
              </div>
            ) : null}

            {/* Une ligne n'apparaît que si la maison l'a remplie : jamais de « à fournir ». */}
            <dl className="mt-8 border-t border-sand-200 text-body">
              {details.map(([libelle, valeur]) => (
                <div
                  key={libelle.fr}
                  className="flex justify-between gap-6 border-b border-sand-200 py-3"
                >
                  <dt className="text-ink-500">{l(libelle)}</dt>
                  <dd className="text-right font-semibold text-ink-900">{valeur}</dd>
                </div>
              ))}
            </dl>
            {commerce?.createur?.bio ? (
              <p className="mt-5 text-body text-ink-700">{commerce.createur.bio}</p>
            ) : null}
          </div>
        </div>
      </Section>

      {/* Le fil du récit : la collection se lit comme un album. La « même culture »
          plaidait par catégorie ; le numéro plaide par voisinage, l'histoire se
          continue à la pièce suivante, en grand. */}
      {parNumero.length > 1 && (
        <Section
          tone="light"
          padded={false}
          container={false}
          className="marge-large pb-24 lg:pb-40"
        >
          <div className="space-y-2">
            <Eyebrow>{l({ fr: 'La collection se lit', en: 'The collection reads on' })}</Eyebrow>
            <h2 className="font-display uppercase text-display-lg">
              {l({ fr: 'Le récit continue', en: 'The story goes on' })}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
          </div>

          <ul className="mt-10 grid grid-cols-2 items-start gap-x-3 lg:items-end lg:mt-14 lg:grid-cols-12 lg:gap-x-5">
            <li className="lg:col-span-3">
              <Voisine piece={precedente} sens="precedente" />
            </li>
            <li className="lg:col-span-6 lg:col-start-7">
              <Voisine piece={suivante} sens="suivante" />
            </li>
          </ul>
        </Section>
      )}
    </>
  )
}
