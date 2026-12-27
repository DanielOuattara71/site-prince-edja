import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { GALERIE_SHOP, PIECES } from '@/acces/boutique'
import { useSeo } from '@/hooks/useSeo'
import { usePagination } from '@/hooks/usePagination'
import { useLangue } from '@/i18n/contexteLangue'
import { cadrageDe } from '@/lib/images'
import { Section } from '@/components/layout/Section'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { BijouCard } from '@/components/cards/BijouCard'
import { ColonneMots } from '@/components/shop/ColonneMots'
import { GalerieLightbox } from '@/components/shop/GalerieLightbox'
import { LookbookPleinEcran } from '@/components/shop/LookbookPleinEcran'
import { cn } from '@/lib/cn'
import { couvertureBoutique } from '@/lib/visuels'
import { FiltresCatalogue } from '@/components/shop/FiltresCatalogue'
import { SectionLivres } from '@/components/shop/SectionLivres'

/** Photographie de couverture. Sans elle, le fond forêt et le titre restent seuls. */
function Couverture() {
  const { src, srcSet, sizes } = couvertureBoutique()
  // En bandeau large, la photo de l'accueil se cadre sur le visage et les mains, pas au milieu.
  const accueil = src.endsWith('/accueil-heros')
  const [absente, setAbsente] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  // L'image est visible dès le HTML : l'attendre retardait la page de deux secondes sur mobile.
  // Son échec peut précéder l'arrivée du JavaScript, on le vérifie donc aussi au montage.
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth === 0) setAbsente(true)
  }, [])

  if (absente) return null
  return (
    <>
      <img
        ref={imgRef}
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt=""
        fetchPriority="high"
        onError={() => setAbsente(true)}
        className={cn(
          'absolute inset-0 h-full w-full object-cover',
          accueil && 'object-[31%_50%] md:object-[31%_10%]',
        )}
        style={accueil ? undefined : cadrageDe(src)}
      />
      <div aria-hidden className="overlay-hero-scrim-forest absolute inset-0 opacity-70" />
      <div aria-hidden className="overlay-cinema-forest absolute inset-0 opacity-30" />
    </>
  )
}

/**
 * Page Edja Shop, sur le modèle de la maquette choisie par le client (27/12/2026) : un seul titre
 * géant, EDJA SHOP, avec sa ligne ; la photo « Chaque bijou est une histoire » dès le premier
 * écran ; puis une page de magazine, presque pleine largeur, avec beaucoup d'air.
 */
export default function ShopPage() {
  const [galerieIndex, setGalerieIndex] = useState<number | null>(null)
  const rail = useRef<HTMLDivElement>(null)
  const defiler = (sens: 1 | -1) => {
    const piste = rail.current
    if (!piste) return
    const premiere = piste.firstElementChild
    // 35 % : deux cartes presque entières visibles + une entamée (typographie légère).
    const largeur = premiere ? premiere.getBoundingClientRect().width : piste.clientWidth * 0.35
    piste.scrollBy({ left: sens * largeur, behavior: 'smooth' })
  }

  const { t, l, langue } = useLangue()
  const { page } = usePagination()
  useSeo({
    title:
      page > 1
        ? `${t('boutique.page')} ${page}`
        : l({ fr: 'Edja Shop · Bijoux et livres', en: 'Edja Shop · Jewellery and books' }),
    description: l({
      fr: 'Des objets qui parlent, des symboles qui relient : les bijoux et les livres d’Edja Shop, la boutique de Prince Edja.',
      en: 'Objects that speak, symbols that connect: the jewellery and books of Edja Shop, Prince Edja’s shop.',
    }),
    requete: page > 1 ? `?page=${page}` : '',
  })

  // Sélection mise en avant — les 4 premières pièces, étiquetées « Tribal ».
  const selection = PIECES.slice(0, 4)

  return (
    <>
      {/* L'ouverture remplit le premier écran : le titre, sa ligne, et la photo prend le reste. */}
      <Section
        tone="light"
        padded={false}
        container={false}
        className="marge-large flex flex-col bg-sand-50 pt-16 md:min-h-svh lg:pt-20"
      >
        <TitrePlein texte="Edja Shop" uneLigne />
        <div className="relative mt-5 overflow-hidden bg-forest-950 text-cream-100 max-md:aspect-4/5 md:min-h-100 md:flex-1">
          <Couverture />
          <div className="absolute inset-0 z-10 flex items-end p-5 md:justify-end md:p-8 lg:items-center">
            {/* La phrase anglaise, plus longue, passe à la ligne plus tôt pour laisser le visage libre. */}
            <h2
              className={cn(
                'font-display uppercase text-display-lg md:w-fit',
                langue === 'en' ? 'md:max-w-1/2' : 'md:max-w-3/5',
              )}
            >
              {l({ fr: 'Chaque bijou', en: 'Every piece of jewellery' })}
              <br />
              {l({ fr: 'est une histoire', en: 'tells a story' })}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
          </div>
        </div>
      </Section>

      <div className="marge-large grid gap-x-5 gap-y-4 bg-sand-50 pt-6 lg:grid-cols-12">
        <p className="text-body font-semibold text-ink-900 lg:col-span-5">
          {l({
            fr: 'Collection TRIBE — édition limitée',
            en: 'TRIBE collection — limited edition',
          })}
        </p>
        <p className="max-w-xl text-body text-ink-700 lg:col-span-5 lg:col-start-7">
          {l({
            fr: 'Bronze, laiton, argent. Des objets rituels portés à la main — chacun raconte une culture d’Afrique de l’Ouest.',
            en: 'Bronze, brass, silver. Ritual objects worn by hand — each tells the story of a West African culture.',
          })}
        </p>
      </div>

      {/* Signature « La Collection TRIBE ». */}
      <section className="marge-large bg-sand-50 pt-24 lg:pt-40">
        <h2 className="font-display uppercase text-display-lg text-ink-900">
          {l({ fr: 'La', en: 'The' })} Collection
          <br />
          TRIBE
          <span aria-hidden className="text-clay-600">
            .
          </span>
        </h2>
      </section>

      {/* Sélection : rail horizontal (scroll-snap) des 4 premières pièces, avec ses flèches. La
          quatrième dépasse de l'écran : on voit que la rangée défile. */}
      <section aria-labelledby="boutique-selection" className="bg-sand-50 pt-12 pb-24 lg:pb-40">
        <div className="w-full">
          <div className="marge-large mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label-caps text-clay-700">
                {l({ fr: 'Notre sélection', en: 'Our selection' })}
              </p>
              <h2
                id="boutique-selection"
                className="mt-2 font-display uppercase text-heading-md text-ink-900"
              >
                {l({ fr: 'Sélection', en: 'Selection' })}
                <span aria-hidden className="text-clay-600">
                  .
                </span>
              </h2>
              <p className="mt-2 max-w-sm text-body text-ink-700">
                {l({
                  fr: 'Les pièces que nous aimons porter en ce moment — bronze, laiton et argent.',
                  en: 'The pieces we love to wear right now — bronze, brass and silver.',
                })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => defiler(-1)}
                aria-label={l({ fr: 'Faire défiler vers la gauche', en: 'Scroll left' })}
                className="flex size-11 items-center justify-center rounded-full border border-ink-500 text-ink-700 transition-colors duration-(--d-fast) hover:bg-sand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-600"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => defiler(1)}
                aria-label={l({ fr: 'Faire défiler vers la droite', en: 'Scroll right' })}
                className="flex size-11 items-center justify-center rounded-full border border-ink-500 text-ink-700 transition-colors duration-(--d-fast) hover:bg-sand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-600"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
          <div
            ref={rail}
            className="marge-large flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-pl-4 pb-2 [scrollbar-width:none] sm:scroll-pl-6 md:gap-5 lg:scroll-pl-9 [&::-webkit-scrollbar]:hidden"
            aria-label={l({ fr: 'Sélection de pièces Edja Shop', en: 'Edja Shop selection' })}
          >
            {selection.map((bijou, rang) => (
              <div key={bijou.slug} className="w-[44vw] shrink-0 snap-start md:w-[30vw]">
                <BijouCard bijou={bijou} rang={rang} sizes="(max-width: 767px) 44vw, 30vw" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <ColonneMots />

      {/* Le catalogue : recherche, filtres et grille de magazine paginée. */}
      <Section
        tone="light"
        className="marge-large bg-sand-50 pt-24 pb-24 lg:pt-40 lg:pb-40"
        padded={false}
        container={false}
      >
        <FiltresCatalogue />
      </Section>

      {/* Mosaïque lookbook : plein écran sans cadre, à la façon Slight Twist.
          Contract 1.16.0 : aucune photo validée dans l'admin = aucun lookbook affiché. */}
      {GALERIE_SHOP.length > 0 ? (
        <Section tone="light" className="bg-sand-100" padded={false} container={false}>
          <div id="galerie" className="scroll-mt-24">
            <LookbookPleinEcran images={GALERIE_SHOP} onOuvrir={setGalerieIndex} />
          </div>
        </Section>
      ) : null}

      <SectionLivres />

      <div aria-hidden className="h-20 bg-sand-50 sm:h-24" />

      {GALERIE_SHOP.length > 0 ? (
        <GalerieLightbox
          images={GALERIE_SHOP}
          index={galerieIndex}
          onChangeIndex={setGalerieIndex}
        />
      ) : null}
    </>
  )
}
