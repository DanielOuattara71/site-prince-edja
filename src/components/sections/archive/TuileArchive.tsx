import type { EntreeArchive } from '@/acces/projets'
import { ImageSite } from '@/components/media/ImageSite'
import { AfricanPattern, type MotifAfricain } from '@/components/motifs/AfricanPattern'
import { useLangue } from '@/i18n/contexteLangue'
import { cn } from '@/lib/cn'

/** Sept places sur quatre colonnes, trois rangées pleines ; le dessin se répète ensuite. */
const PLACES = ['col-span-2 row-span-2', '', '', 'col-span-2', '', '', 'col-span-2']

const DECORS: { fond: string; motif: MotifAfricain }[] = [
  { fond: 'bg-clay-700 text-cream-100', motif: 'spiral-02' },
  { fond: 'bg-sand-200 text-ink-900', motif: 'linear-01' },
  { fond: 'bg-night-900 text-cream-100', motif: 'circulaire-03' },
  { fond: 'bg-forest-900 text-cream-100', motif: 'symetrique-04' },
  { fond: 'bg-ink-700 text-cream-100', motif: 'lineaire-05' },
  { fond: 'bg-sand-200 text-ink-900', motif: 'spiral-02' },
  { fond: 'bg-sand-300 text-ink-900', motif: 'circulaire-03' },
]

/** Une entrée annoncée, sans texte ni source : son titre, sa catégorie, et la mention « À venir ». */
export function TuileArchive({ entree, rang }: { entree: EntreeArchive; rang: number }) {
  const { l } = useLangue()
  const { fond, motif } = DECORS[rang % DECORS.length]!
  const grande = rang % PLACES.length === 0
  return (
    <li
      className={cn(
        'relative isolate flex min-h-52 flex-col justify-between gap-10 overflow-hidden p-4 lg:min-h-72 lg:p-6',
        entree.image ? 'bg-night-900 text-cream-100' : fond,
        PLACES[rang % PLACES.length],
      )}
    >
      {entree.image ? (
        <div aria-hidden className="absolute inset-0 -z-10">
          <ImageSite
            src={entree.image}
            alt=""
            loading="lazy"
            decoding="async"
            sizes={grande ? '(min-width: 64rem) 50vw, 100vw' : '(min-width: 64rem) 25vw, 50vw'}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900/85 via-night-900/30 to-night-900/50" />
        </div>
      ) : (
        <AfricanPattern
          motif={motif}
          couleur="currentColor"
          opacite={0.16}
          className={cn(
            '-z-10',
            grande
              ? '-right-[8%] top-12 h-3/5 w-3/4 lg:top-[16%] lg:w-2/3'
              : '-right-6 top-12 size-24 lg:top-14 lg:size-36',
          )}
        />
      )}
      <p className="label-caps flex flex-wrap justify-between gap-x-4 gap-y-1">
        <span>{entree.categorie}</span>
        <span>{l({ fr: 'À venir', en: 'Coming soon' })}</span>
      </p>
      <h3
        className={cn(
          'font-display uppercase text-balance hyphens-auto',
          grande ? 'text-heading-md lg:text-display-lg' : 'text-heading-sm lg:text-heading-md',
        )}
      >
        {entree.titre}
      </h3>
    </li>
  )
}
