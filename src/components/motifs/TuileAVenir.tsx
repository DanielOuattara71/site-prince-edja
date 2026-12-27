import { AfricanPattern, type MotifAfricain } from '@/components/motifs/AfricanPattern'
import { cn } from '@/lib/cn'

const NUIT = 'bg-night-900 text-sand-300'
const BRUN = 'bg-ink-700 text-sand-200'
const SABLE = 'bg-sand-200 text-ink-900'
const CREME = 'bg-sand-100 text-clay-700'

/** Motif et fond de la tuile, dans l'ordre des rangs : toujours les mêmes pour un contenu. */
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

interface TuileAVenirProps {
  /** Rang du contenu dans sa liste, à partir de 0 : il choisit le motif et le fond. */
  rang: number
  /** Ce qui manque : « Photo à venir », « Affiche à venir »… */
  mention?: string
  className?: string
}

/** Tient la place d'une image qui n'existe pas encore, avec un motif de la maison, et le dit. */
export function TuileAVenir({ rang, mention, className }: TuileAVenirProps) {
  const [motif, fond] = TUILES[rang % TUILES.length]!
  return (
    <div className={cn('relative grid h-full w-full place-items-center', fond, className)}>
      <AfricanPattern
        motif={motif}
        inline
        couleur="currentColor"
        opacite={1}
        className="aspect-square h-auto max-h-[62%] w-[58%]"
      />
      {mention ? (
        <span className="absolute bottom-3 left-3 text-caption font-semibold">{mention}</span>
      ) : null}
    </div>
  )
}
