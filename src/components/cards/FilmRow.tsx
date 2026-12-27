import { Link } from 'react-router'
import { LazyImage } from '@/components/media/LazyImage'
import { cn } from '@/lib/cn'
import { srcsetContenu, SIZES_CARTE } from '@/lib/visuels'
import { depuisCarte } from '@/lib/trajets-rideau'

interface FilmRowProps {
  numero: string
  titre: string
  lieu: string
  pitch?: string
  image: string
  to: string
  /** Film montré en grand à côté de la liste, sur ordinateur. */
  actif: boolean
  onChoisir: () => void
}

/**
 * Un film de la liste de l'accueil. Sur téléphone, il porte sa photo et son texte ; sur ordinateur,
 * les deux passent dans la grande photo voisine (`FilmsList`) et le texte reste lu ici.
 */
export function FilmRow({ numero, titre, lieu, pitch, image, to, actif, onChoisir }: FilmRowProps) {
  return (
    <Link
      to={to}
      state={depuisCarte('episode')}
      onMouseEnter={onChoisir}
      onFocus={onChoisir}
      className={cn(
        'group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-2 border-t border-cream-100/25 py-7 transition-colors duration-(--d-base) hover:border-clay-500/70 lg:py-3',
        actif && 'lg:border-clay-500/70',
      )}
    >
      <span aria-hidden className="w-6 font-display text-heading-sm text-gold-400">
        {numero}
      </span>

      <div className="min-w-0">
        <h3
          className={cn(
            'font-display uppercase text-heading-md transition-colors duration-(--d-base) group-hover:text-clay-500',
            actif && 'lg:text-clay-500',
          )}
        >
          {titre}
        </h3>
        {image ? (
          <LazyImage
            src={image}
            srcSet={srcsetContenu(image)}
            sizes={SIZES_CARTE}
            alt=""
            ratio="16/10"
            className="mt-4 rounded-md lg:hidden"
          />
        ) : null}
        {pitch && (
          <p className="mt-2 max-w-md text-caption text-cream-100/60 lg:sr-only">{pitch}</p>
        )}
      </div>

      <span className="label-caps self-center text-cream-100/60">{lieu}</span>
    </Link>
  )
}
