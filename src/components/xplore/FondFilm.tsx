import { ParallaxImage } from '@/components/media/ParallaxImage'
import { FondMotif } from '@/components/motifs/FondMotif'

/**
 * Fond du haut d'une fiche de film ou d'étape : la photo de l'admin, sinon un motif de la maison.
 * Le voile suit le texte : à gauche sur ordinateur, partout sur mobile où il prend la largeur.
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
          <div className="absolute inset-0 bg-night-900/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-night-900/90 lg:via-night-900/65 lg:to-transparent" />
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
