import type { ReactNode } from 'react'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/motion/Reveal'

export interface BlocTexte {
  titre: string
  /** Texte simple (les retours à la ligne sont gardés) ou contenu déjà mis en forme. */
  contenu: ReactNode
}

/** Textes longs d'une fiche : le titre à gauche, la lecture à droite. Sans bloc, rien ne s'affiche. */
export function TextesLongs({ blocs, children }: { blocs: BlocTexte[]; children?: ReactNode }) {
  if (blocs.length === 0 && !children) return null
  return (
    <Section tone="light">
      <Container className="space-y-12 lg:space-y-16">
        {blocs.map((bloc) => (
          <Reveal key={bloc.titre} className="grid gap-4 lg:grid-cols-12 lg:gap-5">
            <h2 className="font-display uppercase text-heading-md lg:col-span-4">
              {bloc.titre}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
            <div className="max-w-3xl text-body text-ink-700 lg:col-span-7 lg:col-start-6">
              {typeof bloc.contenu === 'string' ? (
                <p className="whitespace-pre-line">{bloc.contenu}</p>
              ) : (
                bloc.contenu
              )}
            </div>
          </Reveal>
        ))}
        {children}
      </Container>
    </Section>
  )
}
