import type { Bijou } from '@/types'
import { estPhotoProvisoire } from '@/acces/photos-provisoires'
import { ImageSite } from '@/components/media/ImageSite'
import { AfricanPattern, type MotifAfricain } from '@/components/motifs/AfricanPattern'
import { cn } from '@/lib/cn'
import { useLangue } from '@/i18n/contexteLangue'

const NUIT = 'bg-night-900 text-sand-300'
const BRUN = 'bg-ink-700 text-sand-200'
const SABLE = 'bg-sand-200 text-ink-900'
const CREME = 'bg-sand-100 text-clay-700'

/** Motif et fond de la tuile, dans l'ordre des numéros : toujours les mêmes pour une pièce. */
const TUILES: [MotifAfricain, string][] = [
  ['circulaire-03', BRUN],
  ['spiral-02', SABLE],
  ['linear-01', SABLE],
  ['symetrique-04', BRUN],
  ['spiral-02', CREME],
  ['lineaire-05', NUIT],
  ['linear-01', CREME],
  ['circulaire-03', NUIT],
  ['lineaire-05', SABLE],
  ['symetrique-04', NUIT],
]

interface VisuelPieceProps {
  piece: Bijou
  image?: string
  alt: string
  sizes: string
  /** Première image de la page : chargée tout de suite. */
  prioritaire?: boolean
  className?: string
}

/**
 * Photo d'une pièce. Tant que la vraie photo n'est pas dans l'admin, un motif de la maison prend
 * sa place et le dit : jamais une photo de banque d'images.
 */
export function VisuelPiece({
  piece,
  image = piece.image,
  alt,
  sizes,
  prioritaire = false,
  className,
}: VisuelPieceProps) {
  const { t } = useLangue()

  if (!image || estPhotoProvisoire(image)) {
    const numero = Number.parseInt(piece.numero, 10) || 1
    const [motif, fond] = TUILES[(numero - 1) % TUILES.length]!
    return (
      <div className={cn('relative grid h-full w-full place-items-center', fond)}>
        <AfricanPattern
          motif={motif}
          inline
          couleur="currentColor"
          opacite={1}
          className="w-[58%]"
        />
        <span className="absolute bottom-3 left-3 text-caption font-semibold">
          {t('boutique.photoAVenir')}
        </span>
      </div>
    )
  }
  return (
    <ImageSite
      src={image}
      sizes={sizes}
      alt={alt}
      loading={prioritaire ? 'eager' : 'lazy'}
      fetchPriority={prioritaire ? 'high' : 'auto'}
      decoding="async"
      className={cn('h-full w-full object-cover', className)}
    />
  )
}
