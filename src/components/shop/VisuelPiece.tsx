import type { Bijou } from '@/types'
import { estPhotoProvisoire } from '@/acces/photos-provisoires'
import { ImageSite } from '@/components/media/ImageSite'
import { TuileAVenir } from '@/components/motifs/TuileAVenir'
import { cn } from '@/lib/cn'
import { useLangue } from '@/i18n/contexteLangue'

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
    return (
      <TuileAVenir
        rang={(Number.parseInt(piece.numero, 10) || 1) - 1}
        mention={t('boutique.photoAVenir')}
      />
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
