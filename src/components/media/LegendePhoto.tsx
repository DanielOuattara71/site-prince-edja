import type { LucideIcon } from 'lucide-react'

interface Props {
  titre?: string
  legende?: string
  /** Ce que fait un clic sur la photo : l'agrandir, ou suivre son lien. */
  icone?: LucideIcon
}

/** Titre d'une photo de galerie, posé dessous. Le parent porte `group`. */
export function LegendePhoto({ titre, legende, icone: Icone }: Props) {
  return (
    <span className="mt-3 flex items-start justify-between gap-4">
      <span className="min-w-0">
        {titre && (
          <span
            data-titre-photo
            className="block font-display text-heading-sm uppercase text-ink-900"
          >
            {titre}
          </span>
        )}
        {legende && (
          <span className="mt-1 block max-w-md text-caption text-ink-500">{legende}</span>
        )}
      </span>
      {Icone && (
        <Icone
          aria-hidden
          className="mt-1 size-4 shrink-0 text-ink-500 transition-colors duration-(--d-fast) group-hover:text-clay-600"
        />
      )}
    </span>
  )
}
