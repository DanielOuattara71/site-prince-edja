import { useMemo, type CSSProperties } from 'react'
import { Maximize2 } from 'lucide-react'
import { useLangue } from '@/i18n/contexteLangue'
import { ImageSite } from '@/components/media/ImageSite'
import { Devoile } from '@/components/motion/Devoile'
import type { GalerieImage } from '@/types'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'
import { enRangees } from '@/lib/galerie'
import { proportionDe } from '@/lib/images'
import { srcsetContenu } from '@/lib/visuels'

interface Props {
  images: GalerieImage[]
  onOuvrir: (index: number) => void
}

/**
 * Galerie éditoriale de la boutique.
 *
 * Elle est indépendante des fiches produit : `images` ne contient pas les visuels
 * des pièces, et un clic n'ouvre pas une fiche. Le regard porte sur les gestes,
 * les symboles et les détails qui entourent la collection.
 *
 * Les photos se montrent entières : dans une rangée elles ont la même hauteur, et chacune
 * garde ses proportions (`enRangees`). Sur téléphone elles se suivent, une photo en hauteur
 * décalée à droite. Le titre se lit sous la photo : au doigt, il n'y a pas de survol.
 */
export function LookbookPleinEcran({ images, onOuvrir }: Props) {
  const { l } = useLangue()
  const rangees = useMemo(
    () =>
      enRangees(
        images.map((image, index) => ({ image, index, proportion: proportionDe(image.src) })),
      ),
    [images],
  )

  return (
    <section
      aria-label={l({ fr: 'Galerie de la maison', en: 'The house gallery' })}
      className="bg-sand-100 pb-16 lg:pb-24"
    >
      <div className="marge-large pt-12 sm:pt-16">
        <Eyebrow>{l({ fr: 'La galerie', en: 'The gallery' })}</Eyebrow>
        <h2 className="mt-4 font-display uppercase text-display-lg">
          {l({ fr: 'Regard', en: 'A closer look' })}
          <span aria-hidden className="text-clay-500">
            .
          </span>
        </h2>
      </div>

      <div data-curseur="galerie" className="marge-large space-y-10 pt-10 sm:pt-12 lg:space-y-14">
        {rangees.map(({ photos, somme, largeur }) => (
          <div
            key={photos[0]?.index}
            style={{ '--rangee': `${largeur}%` } as CSSProperties}
            className="flex flex-col gap-10 sm:w-(--rangee) sm:flex-row sm:gap-5"
          >
            {photos.map(({ image, index, proportion }, rang) => {
              const nom = image.titre || image.alt
              const part = Math.round((95 * largeur * proportion) / somme / 100)

              return (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => onOuvrir(index)}
                  aria-label={l({
                    fr: `Agrandir ${nom} en plein écran`,
                    en: `View ${nom} full screen`,
                  })}
                  // La part de chaque photo suit sa proportion : les hauteurs tombent égales.
                  style={{ flexGrow: proportion * 10 }}
                  className={cn(
                    'group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600 sm:w-auto sm:min-w-0 sm:basis-0',
                    proportion < 1 && 'max-sm:w-4/5 max-sm:self-end',
                  )}
                >
                  <span className="block" style={{ aspectRatio: proportion }}>
                    <Devoile rang={rang} className="h-full">
                      <ImageSite
                        src={image.src}
                        srcSet={srcsetContenu(image.src)}
                        sizes={`(max-width: 639px) 92vw, ${part}vw`}
                        alt={image.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-(--d-reveal) ease-expo group-hover:scale-[1.03]"
                      />
                    </Devoile>
                  </span>
                  <span className="mt-3 flex items-start justify-between gap-4">
                    <span className="min-w-0">
                      {image.titre && (
                        <span
                          data-titre-photo
                          className="block font-display text-heading-sm uppercase text-ink-900"
                        >
                          {image.titre}
                        </span>
                      )}
                      {image.legende && (
                        <span className="mt-1 block max-w-md text-caption text-ink-500">
                          {image.legende}
                        </span>
                      )}
                    </span>
                    <Maximize2
                      aria-hidden
                      className="mt-1 size-4 shrink-0 text-ink-500 transition-colors duration-(--d-fast) group-hover:text-clay-600"
                    />
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}
