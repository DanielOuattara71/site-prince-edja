import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { SITE } from '@/acces/site'
import { useLangue } from '@/i18n/contexteLangue'
import { introDelay, EASE_EXPO } from '@/lib/motion'
import { VideoHeros } from '@/components/media/VideoHeros'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { Button } from '@/components/ui/Button'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/** Un bloc du haut de page, qui monte à son tour. Animations réduites : un bloc ordinaire, sans
 *  reste de l'état de départ (retirer les réglages d'un `motion.p` le laissait invisible). */
function Arrivee({ delai, children }: { delai: number; children: ReactNode }) {
  if (useReducedMotion()) return <div>{children}</div>
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: EASE_EXPO, delay: delai }}
    >
      {children}
    </motion.div>
  )
}

export function Hero() {
  const { t } = useLangue()
  const base = introDelay()

  return (
    <section
      data-theme-bare="dark"
      className="grain relative flex min-h-svh flex-col justify-end overflow-hidden bg-night-900 text-cream-100 lg:min-h-[92svh]"
    >
      {/* Photo plein écran sur ordinateur. Sur téléphone, un écran en hauteur ne montrait qu'un
          quart de cette photo en largeur, agrandi trois fois : elle garde sa hauteur utile en haut
          de page et le texte vient dessous (`.heros-photo`, `globals.css`). */}
      <div aria-hidden className="heros-photo absolute inset-x-0 top-0">
        <ParallaxImage
          src={SITE.heroImage}
          srcSet={SITE.heroSrcSet}
          sizes={SITE.heroSizes}
          alt=""
          priority
          className="h-full w-full"
          imgClassName="max-md:scale-100 max-md:transform-none!"
        >
          <VideoHeros image={SITE.heroImage} />
        </ParallaxImage>
        {/*
          Deux voiles, plus quatre. Le film noir global (`overlay-cinema`) assombrissait
          toute l'image à 55 % : la photo ne se lisait plus, et sa disparition suffit à
          établir le fond haut que la barre traverse. Restent la chaleur de marque,
          étalée sur la surface, et le scrim en bas — l'unique garde-fou de lisibilité
          du titre et de la citation.
        */}
        <div className="overlay-hero-warm absolute inset-0 opacity-25" />
        <div className="overlay-hero-scrim absolute inset-0 opacity-90 max-md:hidden" />
        {/* Sur ordinateur, le texte est à droite : le fond gris de la photo y est assombri. */}
        <div className="absolute inset-y-0 right-0 hidden w-3/5 bg-linear-to-l from-night-900/70 via-night-900/70 via-85% to-transparent lg:block" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-night-900 to-transparent md:h-3/5 md:from-night-900/75 lg:hidden" />
      </div>

      {/*
        Motif fourni, posé après la photo pour rester visible : un motif placé avant
        elle passe dessous et disparaît. Il reste sous le contenu (`z-10` sur le
        Container), en crème très atténuée sur le fond nuit.
      */}
      <AfricanPattern
        motif="lineaire-05"
        couleur="var(--color-cream-100)"
        opacite={0.07}
        className="right-0 top-16 hidden h-28 w-28 sm:block lg:top-20 lg:h-40 lg:w-40 [@media(min-width:64rem)_and_(max-height:50rem)]:hidden"
      />

      {/* Le nom tient toute la largeur, en bas. Sur ordinateur, le reste du texte passe au-dessus,
          dans la moitié droite : le visage est à gauche de la photo, rien ne le couvre. */}
      <div className="heros-texte marge-large relative z-10 flex flex-col gap-6 pb-10 sm:pb-12 lg:pb-6">
        <TitrePlein
          texte="Prince Edja"
          uneLigne
          trait={false}
          className="heros-nom text-cream-100 lg:order-2"
        />
        <div className="space-y-6 lg:order-1 lg:ml-auto lg:w-5/12 xl:w-[44%]">
          <Arrivee delai={base + 0.4}>
            <p className="font-display uppercase tracking-[0.18em] text-gold-400">
              {SITE.signature}
            </p>
          </Arrivee>
          <Arrivee delai={base + 0.55}>
            <p className="max-w-xl text-balance font-quote text-heading-sm italic text-cream-100 sm:text-heading-md xl:max-w-none">
              {SITE.manifeste}
            </p>
          </Arrivee>
          <Arrivee delai={base + 0.72}>
            <div className="flex flex-wrap gap-4 pt-2">
              <Button to="/a-propos" variant="primary">
                {t('hero.ctaHistoire')}
              </Button>
              <Button to="/contact" variant="ghost-light">
                {t('hero.ctaTravailler')}
              </Button>
            </div>
          </Arrivee>
        </div>
      </div>
    </section>
  )
}
