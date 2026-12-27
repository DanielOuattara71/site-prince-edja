import { ParallaxImage } from '@/components/media/ParallaxImage'
import { FondMotif } from '@/components/motifs/FondMotif'

/**
 * Fond du haut d'une fiche de film ou d'étape : la photo de l'admin, sinon un motif de la maison.
 * Le texte est posé en bas (`HerosFilm`) : le voile y est fort, et léger là où la photo se regarde.
 */
export function FondFilm({ image, numero }: { image: string; numero: string }) {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {image ? (
        <>
          <ParallaxImage
            src={image}
            alt=""
            priority
            range={5}
            className="absolute inset-0 h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-night-900/90 via-night-900/55 via-20% to-night-900/20 to-60% lg:from-night-900/80 lg:via-night-900/45 lg:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900/95 via-night-900/65 via-55% to-transparent to-90% lg:from-night-900/90 lg:via-night-900/50" />
        </>
      ) : (
        <>
          <FondMotif numero={numero} />
          <div className="absolute inset-0 bg-gradient-to-r from-night-900/80 via-night-900/30 to-transparent" />
        </>
      )}
    </div>
  )
}
