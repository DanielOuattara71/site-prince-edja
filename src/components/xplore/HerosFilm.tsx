import type { ReactNode } from 'react'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Section } from '@/components/layout/Section'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { FondFilm } from '@/components/xplore/FondFilm'

interface HerosFilmProps {
  image: string
  numero: string
  surtitre: ReactNode
  titre: string
  children: ReactNode
}

/** Haut d'une fiche de film ou d'étape : la photo en grand, le titre posé en bas. */
export function HerosFilm({ image, numero, surtitre, titre, children }: HerosFilmProps) {
  return (
    <Section
      tone="dark"
      padded={false}
      container={false}
      className="marge-large relative flex min-h-[86svh] flex-col justify-between gap-16 pt-28 pb-10 lg:min-h-svh lg:pt-32 lg:pb-14"
    >
      <FondFilm image={image} numero={numero} />
      <Breadcrumb
        titreFinal={titre}
        className="relative text-cream-100 [&_a]:text-cream-100/90 [&_a:hover]:text-cream-100 [&_span]:text-cream-100"
      />
      <div className="relative">
        <Eyebrow num={numero} tone="dark" className="mb-3 text-cream-100/90">
          {surtitre}
        </Eyebrow>
        <TitrePlein
          texte={titre}
          uneLigne="ordinateur"
          trait={false}
          className="text-cream-100 [--corps-max:5.5rem] lg:[--corps-max:32svh]"
        />
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-5">{children}</div>
      </div>
    </Section>
  )
}
