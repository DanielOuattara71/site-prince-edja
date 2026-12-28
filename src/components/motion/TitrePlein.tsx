import type { CSSProperties } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { EASE_EXPO, introDelay, rythmeRideau } from '@/lib/motion'
import { largeurTitre, lignesGrandTitre } from '@/lib/titre-plein'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface TitrePleinProps {
  texte: string
  /**
   * Tient sur une ligne, d'un bord à l'autre ; `ordinateur` : sauf sur téléphone. Sinon, le titre
   * passe à la ligne entre deux mots.
   */
  uneLigne?: boolean | 'ordinateur'
  /** Nombre de lignes à ne pas dépasser : un titre long rétrécit. */
  lignes?: number
  /** Point ocre de la maison, après le nom d'une pièce. */
  point?: boolean
  /** Ligne tracée sous le titre. */
  trait?: boolean
  className?: string
}

const PAS = 0.038

/**
 * Le titre géant d'une page (boutique, Taste & Travel), un seul par page : il remplit sa colonne, ses lettres
 * montent l'une après l'autre, puis la ligne se trace. La taille vient de `largeurTitre`.
 */
export function TitrePlein({
  texte,
  uneLigne = false,
  lignes = 6,
  point = false,
  trait = true,
  className,
}: TitrePleinProps) {
  const reduit = useReducedMotion()
  const depart = introDelay() + 0.22
  const rythme = typeof window === 'undefined' ? 1 : rythmeRideau()
  const complet = point ? `${texte}.` : texte
  const mots = complet.split(' ')
  const lignesLarges = lignesGrandTitre(complet)
  // Un titre long arrive dans le même temps qu'un titre court.
  const pas = Math.min(PAS, (30 * PAS) / complet.length)
  let rang = 0

  return (
    <div
      className={cn(
        'titre-plein text-ink-900',
        uneLigne === 'ordinateur' && 'titre-plein--ordinateur',
        className,
      )}
      style={
        {
          '--largeur': largeurTitre(complet, uneLigne === true ? 1 : lignes).toFixed(3),
          '--largeur-ligne': largeurTitre(complet, lignesLarges).toFixed(3),
          '--repli': lignesLarges > 1 ? 'normal' : 'nowrap',
        } as CSSProperties
      }
    >
      <h1
        aria-label={texte}
        className={cn('font-display uppercase', uneLigne === true && 'whitespace-nowrap')}
      >
        {mots.map((mot, m) => (
          <span key={m} aria-hidden>
            {m > 0 && ' '}
            <span className="inline-block whitespace-nowrap">
              {[...mot].map((lettre, i) => {
                const ordre = rang++
                const ocre = point && m === mots.length - 1 && i === mot.length - 1
                return (
                  <span key={i} className={cn('lettre-masquee', ocre && 'text-clay-500')}>
                    {reduit ? (
                      lettre
                    ) : (
                      <motion.span
                        className="inline-block"
                        initial={{ y: '118%' }}
                        animate={{ y: '0%' }}
                        transition={{
                          duration: 0.85 * rythme,
                          ease: EASE_EXPO,
                          delay: depart + ordre * pas * rythme,
                        }}
                      >
                        {lettre}
                      </motion.span>
                    )}
                  </span>
                )
              })}
            </span>
          </span>
        ))}
      </h1>
      {!trait ? null : reduit ? (
        <div aria-hidden className="h-[5px] bg-current" />
      ) : (
        <motion.div
          aria-hidden
          className="h-[5px] origin-left bg-current"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: 0.9 * rythme,
            ease: EASE_EXPO,
            delay: depart + (complet.length * pas + 0.2) * rythme,
          }}
        />
      )}
    </div>
  )
}
