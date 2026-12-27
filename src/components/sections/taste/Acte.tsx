import type { CSSProperties } from 'react'
import { photoDuLieu } from '@/acces/photos-provisoires'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { AfricanPattern, type MotifAfricain } from '@/components/motifs/AfricanPattern'
import { useLangue } from '@/i18n/contexteLangue'
import { cn } from '@/lib/cn'
import { txt } from '@/lib/texteLangue'
import { largeurTitre } from '@/lib/titre-plein'
import type { TravelCity } from '@/types'

/** Fond et motif d'une ville qui attend sa photo, dans l'ordre des actes. */
const DECORS: { motif: MotifAfricain; fond: string; sombre: boolean }[] = [
  { motif: 'symetrique-04', fond: 'bg-clay-700 text-cream-100', sombre: true },
  { motif: 'circulaire-03', fond: 'bg-gold-400 text-ink-900', sombre: false },
  { motif: 'spiral-02', fond: 'bg-forest-700 text-cream-100', sombre: true },
]
const ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

/** Un acte du film : une ville sur tout l'écran, son nom en grand, sa phrase en sous-titre. */
export function Acte({ ville, rang }: { ville: TravelCity; rang: number }) {
  const { l, t, langue } = useLangue()
  const photo = photoDuLieu(ville.image)
  const decor = DECORS[rang % DECORS.length]!

  return (
    <section
      data-theme-bare={photo || decor.sombre ? 'dark' : 'light'}
      className={cn(
        'marge-large relative isolate grid min-h-svh grid-rows-[auto_1fr_auto] overflow-hidden pt-28 pb-14 lg:pt-32 lg:pb-16',
        photo ? 'bg-night-900 text-cream-100' : decor.fond,
      )}
    >
      {photo ? (
        <div aria-hidden className="absolute inset-0 -z-10">
          <ParallaxImage src={photo} alt="" className="h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900/85 via-night-900/20 to-night-900/50" />
        </div>
      ) : (
        <AfricanPattern
          motif={decor.motif}
          couleur="currentColor"
          opacite={0.3}
          className="acte-motif -z-10"
        />
      )}
      <div>
        <p className="font-quote italic text-heading-sm">
          {l({ fr: 'Acte', en: 'Act' })} {ROMAINS[rang] ?? rang + 1}
        </p>
        {photo ? null : (
          <p className="mt-1 text-caption font-semibold">{t('boutique.photoAVenir')}</p>
        )}
      </div>
      <div
        className="acte-nom self-center"
        style={{ '--largeur': largeurTitre(ville.nom, true).toFixed(3) } as CSSProperties}
      >
        <h2 className="font-display uppercase whitespace-nowrap">{ville.nom}</h2>
      </div>
      <p className="text-center text-body-lg font-semibold text-balance">
        {txt(ville, 'intention', langue)}
      </p>
    </section>
  )
}
