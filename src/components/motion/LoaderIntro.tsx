import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  EASE_EXPO,
  EASE_QUART,
  introAlreadyPlayed,
  markIntroDone,
  REPLAY_INTRO_EVENT,
} from '@/lib/motion'
import { SITE } from '@/acces/site'
import { MaskEmblem } from '@/components/motion/MaskEmblem'
import { useReducedMotion } from '@/hooks/useReducedMotion'

// Contenu visible à ~2,5 s (décision du client, 07/11/2026 ; audit AUD-020 : ~3,4 s avant).
// Trois mots × 400 ms, le nom 550 ms, sortie 0,5 s. `introDelay` (lib/motion) suit ce total.
const WORD_MS = 400
const BRAND_MS = 550
const dureeTotale = () => SITE.tagline.length * WORD_MS + BRAND_MS + 80

type Phase = 'words' | 'brand'

export function LoaderIntro() {
  const reducedMotion = useReducedMotion()
  // Même rendu serveur et client : le chargeur est toujours affiché à l'hydratation,
  // puis retiré en effet si l'intro a déjà été jouée (lecture de localStorage côté client).
  const [done, setDone] = useState(false)
  const [phase, setPhase] = useState<Phase>('words')
  const [index, setIndex] = useState(0)

  useEffect(() => {
    // Même rendu à l'hydratation ; la lecture de localStorage (intro déjà jouée) et
    // les minuteries de la séquence s'installent à la première frame.
    const minuter: { actifs: ReturnType<typeof setTimeout>[] } = { actifs: [] }
    const frame = requestAnimationFrame(() => {
      if (reducedMotion === true || introAlreadyPlayed()) {
        setDone(true)
        return
      }
      SITE.tagline.forEach((_, i) => {
        if (i > 0) minuter.actifs.push(setTimeout(() => setIndex(i), i * WORD_MS))
      })
      minuter.actifs.push(
        setTimeout(() => setPhase('brand'), SITE.tagline.length * WORD_MS),
        setTimeout(() => {
          markIntroDone()
          setDone(true)
        }, dureeTotale()),
      )
    })
    return () => {
      cancelAnimationFrame(frame)
      minuter.actifs.forEach(clearTimeout)
    }
  }, [done, reducedMotion])

  useEffect(() => {
    const onReplay = () => {
      setPhase('words')
      setIndex(0)
      setDone(false)
    }
    window.addEventListener(REPLAY_INTRO_EVENT, onReplay)
    return () => window.removeEventListener(REPLAY_INTRO_EVENT, onReplay)
  }, [])

  if (done) return null

  return (
    <AnimatePresence>
      <motion.div
        key="loader"
        role="status"
        aria-label="Chargement du site Prince Edja"
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === 'Tab') event.preventDefault()
        }}
        exit={{ y: '-100%' }}
        transition={{ duration: 0.5, ease: EASE_QUART }}
        className="grain fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-night-900 text-cream-100 sm:gap-10"
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 28, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE_EXPO }}
        >
          <motion.div
            animate={reducedMotion ? undefined : { y: [0, -9, 0] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
          >
            <MaskEmblem className="h-32 w-auto sm:h-44 lg:h-52" />
          </motion.div>
        </motion.div>

        <div aria-live="polite" className="flex h-14 items-center overflow-hidden">
          <AnimatePresence mode="wait">
            {phase === 'words' ? (
              <motion.p
                key={`word-${index}`}
                initial={{ y: '70%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '-70%', opacity: 0 }}
                transition={{ duration: WORD_MS / 1000 - 0.06, ease: EASE_QUART }}
                className="font-quote italic text-body-lg text-cream-100/85"
              >
                {SITE.tagline[index]}
                <span aria-hidden className="text-gold-400">
                  {' '}
                  …
                </span>
              </motion.p>
            ) : (
              <motion.h2
                key="brand"
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.6, ease: EASE_EXPO }}
                className="font-display uppercase text-heading-md tracking-wide text-cream-100"
              >
                {SITE.name}
                <span aria-hidden className="text-clay-500">
                  .
                </span>
              </motion.h2>
            )}
          </AnimatePresence>
        </div>

        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gold-400"
          style={{ animation: `pe-progress ${dureeTotale()}ms linear forwards` }}
        />

        <motion.div
          aria-hidden
          className="absolute inset-x-0 top-full h-[12vh]"
          style={{ borderRadius: '0 0 100% 100%', background: 'var(--color-night-900)' }}
        />
      </motion.div>
    </AnimatePresence>
  )
}
