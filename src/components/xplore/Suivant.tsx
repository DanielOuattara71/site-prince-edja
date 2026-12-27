import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { FondMotif } from '@/components/motifs/FondMotif'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { TitreAjuste } from '@/components/ui/TitreAjuste'

interface SuivantProps {
  to: string
  surtitre: string
  titre: string
  image: string
  numero: string
}

/** Bas d'une fiche : le film ou l'étape qui suit, en grand. La page n'est plus une impasse. */
export function Suivant({ to, surtitre, titre, image, numero }: SuivantProps) {
  return (
    <Link
      to={to}
      data-theme-bare="dark"
      className="marge-large group relative isolate flex min-h-[62svh] flex-col justify-end overflow-hidden bg-night-900 py-10 text-cream-100 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-clay-600 lg:min-h-[74svh] lg:py-14"
    >
      <span aria-hidden className="absolute inset-0 -z-10 block">
        {image ? (
          <>
            <ParallaxImage src={image} alt="" range={5} zoomOnHover className="h-full w-full" />
            <span className="absolute inset-0 bg-gradient-to-t from-night-900/90 via-night-900/40 to-night-900/10" />
          </>
        ) : (
          <FondMotif numero={numero} />
        )}
      </span>
      <span className="label-caps flex items-center gap-3">
        {surtitre}
        <ArrowRight
          aria-hidden
          className="size-4 transition-transform duration-(--d-fast) group-hover:translate-x-1"
        />
      </span>
      <TitreAjuste texte={titre} className="mt-3 max-w-full" />
    </Link>
  )
}
