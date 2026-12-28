import { Link } from 'react-router'
import { Check } from 'lucide-react'
import type { Bijou } from '@/types'
import { formatFCFA } from '@/lib/format'
import { useLangue } from '@/i18n/contexteLangue'
import { cultureBijou, nomBijou } from '@/acces/boutique'
import { useDemande } from '@/lib/demande'
import { cn } from '@/lib/cn'
import { Devoile } from '@/components/motion/Devoile'
import { VisuelPiece } from '@/components/shop/VisuelPiece'
import { depuisCarte } from '@/lib/trajets-rideau'

interface BijouCardProps {
  bijou: Bijou
  /** Grande image carrée de la grille de magazine ; sinon un portrait 4:5. */
  grande?: boolean
  /** Place dans la rangée, pour décaler le dévoilement. */
  rang?: number
  sizes?: string
}

/**
 * Carte d'une pièce de la collection.
 *
 * Rendu de magazine : aucun cadre, aucun arrondi, aucune ombre ; l'image se dévoile
 * de gauche à droite et porte le rond « Voir la pièce ». La carte entière est un lien vers la fiche, car une pièce sans fiche
 * atteignable est une impasse, et le `focus-visible` garde le clavier visible.
 *
 * L'ajout à la sélection est un **bouton frère**, pas un enfant du lien : tant
 * qu'il vivait à l'intérieur, le cliquer déclenchait aussi la navigation vers la
 * fiche, et l'ajout était impossible sans quitter la liste.
 *
 * Les montants ne sont pas déclarés dans `Bijou` : ils sont lus tels quels
 * quand la donnée en porte, et la carte reste muette sur le prix tant qu'aucun
 * montant n'existe.
 */
export function BijouCard({
  bijou,
  grande = false,
  rang,
  sizes = 'auto, (max-width: 640px) 50vw, 33vw',
}: BijouCardProps) {
  const { present, basculer } = useDemande()
  const { t, l, langue } = useLangue()
  const commerce = bijou.commerce
  const culture = cultureBijou(bijou, langue)
  const prix = commerce?.prix ?? null
  const ancienPrix = commerce?.ancienPrix ?? null
  const choisi = present(bijou.slug)
  const promo = prix != null && ancienPrix != null && ancienPrix > prix

  return (
    <article className="group @container">
      <Link
        to={`/boutique/${bijou.slug}`}
        state={depuisCarte('bijou')}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600"
      >
        <Devoile
          rang={rang}
          rond={l({ fr: 'Voir la pièce', en: 'View the piece' })}
          className={grande ? 'aspect-square' : 'aspect-4/5'}
        >
          <VisuelPiece
            piece={bijou}
            sizes={sizes}
            alt={`Bijou ${nomBijou(bijou, langue)}${culture ? `, inspiré de la culture ${culture}` : ''}`}
            className="transition-transform duration-(--d-reveal) ease-expo group-hover:scale-[1.03]"
          />
        </Devoile>

        {/* Nom et prix sur une même ligne, alignés au bord exact de l'image : pas de
            décalage, la légende et la photo reposent sur la même grille. La ligne de
            prix est toujours rendue — « Sur demande » à défaut de montant — pour que
            toutes les cartes gardent la même hauteur, et pour que le visiteur sache
            où on en est au lieu de lire un silence. */}
        <div className="mt-3 flex flex-col justify-between gap-x-3 text-body @min-[10.5rem]:flex-row @min-[10.5rem]:flex-wrap @min-[10.5rem]:items-baseline">
          <p className="font-bold text-ink-900">{nomBijou(bijou, langue)}</p>
          <p className="flex items-baseline gap-2 whitespace-nowrap font-medium">
            {promo && <span className="text-ink-500 line-through">{formatFCFA(ancienPrix)}</span>}
            <span className={promo ? 'text-promo-500' : 'text-ink-700'}>
              {prix != null ? formatFCFA(prix) : t('demande.surDemande')}
            </span>
          </p>
        </div>
        <p className="text-caption text-ink-500">{culture}</p>
      </Link>

      {/* Pleine largeur sur téléphone, où la carte est étroite ; à sa taille ailleurs, sous une
          grande image comme sous une petite. */}
      <button
        type="button"
        onClick={() => basculer(bijou)}
        aria-pressed={choisi}
        className={cn(
          'mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-2 sm:w-fit sm:px-4 text-caption font-semibold transition-colors duration-(--d-fast)',
          choisi
            ? 'border-night-900 bg-night-900 text-cream-100'
            : 'border-ink-500 text-ink-700 hover:bg-sand-200',
        )}
      >
        {/* La coche dit l'état d'un coup d'œil. Le seul changement de libellé
            passait inaperçu : on ne savait pas si l'ajout avait pris. */}
        {choisi && <Check aria-hidden className="size-4" />}
        {choisi ? t('demande.retirer') : t('carte.ajouter')}
      </button>
    </article>
  )
}
