import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { largeurTitre } from '@/lib/titre-plein'

interface TitreAjusteProps {
  texte: string
  niveau?: 1 | 2 | 3
  point?: boolean
  /** Le titre tient sur une ligne, quitte à être plus petit. */
  uneLigne?: boolean
  className?: string
}

/**
 * Grand titre venu de l'admin : il rétrécit si son mot le plus long est plus large que sa colonne,
 * au lieu d'en sortir (`.titre-ajuste`, globals.css).
 */
export function TitreAjuste({
  texte,
  niveau = 2,
  point = false,
  uneLigne = false,
  className,
}: TitreAjusteProps) {
  const Titre = `h${niveau}` as const
  return (
    <div
      className="titre-ajuste"
      style={
        {
          '--largeur': largeurTitre(point ? `${texte}.` : texte, uneLigne).toFixed(3),
        } as CSSProperties
      }
    >
      <Titre className={cn('font-display uppercase', uneLigne && 'whitespace-nowrap', className)}>
        {texte}
        {point ? (
          <span aria-hidden className="text-clay-500">
            .
          </span>
        ) : null}
      </Titre>
    </div>
  )
}
