import { useLangue } from '@/i18n/contexteLangue'
import { Link } from 'react-router'
import { PRESS } from '@/acces/preuves'
import { Container } from '@/components/layout/Container'
import { Marquee } from '@/components/motion/Marquee'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Reveal } from '@/components/motion/Reveal'

export function PressMarquee() {
  const { l } = useLangue()
  const SOURCES = [...new Set(PRESS.map((item) => item.source))]
  if (SOURCES.length === 0) return null

  return (
    <section
      aria-label={l({ fr: 'Ils parlent de Prince Edja', en: 'They talk about Prince Edja' })}
      className="overlay-savane border-y border-sage-300 py-10"
    >
      <Container>
        <Reveal>
          <Eyebrow>Ils en parlent</Eyebrow>
        </Reveal>
      </Container>
      <Link to="/presse" className="mt-5.5 block py-2.5">
        <span className="sr-only">{l({ fr: 'Lire la revue de presse complète :', en: 'Read the full press review:' })}</span>
        <Marquee duration={30}>
          {SOURCES.map((source) => (
            <span key={source} className="flex shrink-0 items-center">
              <span className="whitespace-nowrap px-8 font-display uppercase text-heading-sm text-ink-500 transition-colors duration-(--d-fast) hover:text-leaf-600 lg:text-heading-md">
                {source}
              </span>
              <span aria-hidden className="size-1.5 rounded-full bg-leaf-600" />
            </span>
          ))}
        </Marquee>
      </Link>
    </section>
  )
}
