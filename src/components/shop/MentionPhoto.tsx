import { estPhotoProvisoire } from '@/acces/photos-provisoires'
import { useLangue } from '@/i18n/contexteLangue'

/** « Photo à venir », posée sur l'image d'une pièce qui n'a pas encore sa vraie photographie. */
export function MentionPhoto({ image }: { image: string }) {
  const { t } = useLangue()
  if (!estPhotoProvisoire(image)) return null
  return (
    <span className="absolute bottom-3 left-3 z-10 rounded-full bg-night-900/85 px-3 py-1 text-caption text-cream-100">
      {t('boutique.photoAVenir')}
    </span>
  )
}
