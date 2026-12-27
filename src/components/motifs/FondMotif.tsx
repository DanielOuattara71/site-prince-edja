import { AfricanPattern, type MotifAfricain } from '@/components/motifs/AfricanPattern'
import { cn } from '@/lib/cn'

const DECORS: { fond: string; motif: MotifAfricain }[] = [
  { fond: 'bg-ink-700', motif: 'circulaire-03' },
  { fond: 'bg-clay-700', motif: 'symetrique-04' },
  { fond: 'bg-forest-900', motif: 'spiral-02' },
  { fond: 'bg-clay-700', motif: 'linear-01' },
]

interface FondMotifProps {
  /** Numéro du film : il choisit toujours le même décor. */
  numero: string
  /** Côté du motif : à l'opposé du texte. */
  cote?: 'gauche' | 'droite'
}

/** Fond plein écran d'un film qui n'a pas encore sa photo. Il remplit son parent positionné. */
export function FondMotif({ numero, cote = 'droite' }: FondMotifProps) {
  const { fond, motif } = DECORS[(Number.parseInt(numero, 10) || 0) % DECORS.length]!
  return (
    <div aria-hidden className={cn('absolute inset-0 overflow-hidden', fond)}>
      <AfricanPattern
        motif={motif}
        couleur="var(--color-cream-100)"
        opacite={0.2}
        className={cn(
          'top-[6%] aspect-square h-1/2 lg:top-[10%] lg:h-4/5',
          cote === 'droite'
            ? '-right-[12%] lg:right-[4%]'
            : '-right-[12%] lg:right-auto lg:left-[4%]',
        )}
      />
    </div>
  )
}
