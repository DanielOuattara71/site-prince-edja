import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { DESTINATIONS } from '@/acces/projets'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { TitreAjuste } from '@/components/ui/TitreAjuste'
import { useLangue } from '@/i18n/contexteLangue'
import { compter } from '@/lib/compter'
import { CONTOUR_PAYS, VUE_PAYS, projeter } from '@/lib/silhouette'

/** Le pays, ses étapes en points d'or, et celle de la page en évidence. */
function Situation({ etape }: { etape: (typeof DESTINATIONS)[number] }) {
  const { l } = useLangue()
  const ici = projeter(etape)
  return (
    <svg
      viewBox={VUE_PAYS}
      role="img"
      aria-label={l({
        fr: `${etape.nom}, en Côte d’Ivoire`,
        en: `${etape.nom}, in Côte d’Ivoire`,
      })}
      className="mx-auto block max-h-[70svh] w-full"
    >
      <defs>
        <linearGradient id="pays-situation" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="var(--color-forest-700)" />
          <stop offset="0.55" stopColor="var(--color-forest-900)" />
          <stop offset="1" stopColor="var(--color-forest-950)" />
        </linearGradient>
        <path id="contour-situation" d={CONTOUR_PAYS} />
      </defs>
      {[
        [58, 0.22],
        [34, 0.3],
        [14, 0.45],
      ].map(([trait, opacite]) => (
        <use
          key={trait}
          href="#contour-situation"
          fill="none"
          stroke="var(--color-sand-300)"
          strokeWidth={trait}
          strokeLinejoin="round"
          opacity={opacite}
        />
      ))}
      <use href="#contour-situation" fill="url(#pays-situation)" />
      {DESTINATIONS.filter((autre) => autre.slug !== etape.slug).map((autre) => {
        const { x, y } = projeter(autre)
        return <circle key={autre.slug} cx={x} cy={y} r="7" fill="var(--color-gold-400)" />
      })}
      <circle
        cx={ici.x}
        cy={ici.y}
        r="30"
        fill="none"
        stroke="var(--color-gold-400)"
        strokeWidth="2"
      />
      <circle cx={ici.x} cy={ici.y} r="21" fill="var(--color-clay-600)" />
      {etape.numero ? (
        <text
          x={ici.x}
          y={ici.y}
          dy="0.36em"
          textAnchor="middle"
          fill="var(--color-cream-100)"
          fontSize="19"
          fontWeight="700"
        >
          {etape.numero}
        </text>
      ) : null}
    </svg>
  )
}

interface TerritoireProps {
  surtitre: string
  titre: string
  /** L'étape à montrer. Sans elle, la section garde son texte et son lien. */
  etape?: (typeof DESTINATIONS)[number]
}

/** Où le film a été tourné : le lieu dans le pays, et le chemin vers la carte complète. */
export function Territoire({ surtitre, titre, etape }: TerritoireProps) {
  const { l } = useLangue()
  const n = DESTINATIONS.length
  return (
    <Section tone="light" container={false} className="marge-large bg-sand-150">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-5">
        <Reveal className="space-y-6 lg:col-span-5">
          <Eyebrow>{surtitre}</Eyebrow>
          <TitreAjuste texte={titre} point />
          {n > 0 ? (
            <>
              <p className="max-w-md text-body-lg text-ink-700">
                {l({
                  fr: `La carte interactive de Côte d’Ivoire regroupe les ${compter(n, 'fr', 'étapes', 'étapes')} de la saison.`,
                  en: `The interactive map of Côte d'Ivoire gathers the ${compter(n, 'en', 'stops', 'stops')} of the season.`,
                })}
              </p>
              <Link
                to="/xplore#carte"
                className="group inline-flex min-h-11 items-center gap-2 text-button font-semibold text-clay-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600"
              >
                {l({ fr: 'Voir la carte des étapes', en: 'View the map of stops' })}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-(--d-fast) group-hover:translate-x-1"
                />
              </Link>
            </>
          ) : null}
        </Reveal>
        {etape ? (
          <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
            <Situation etape={etape} />
          </Reveal>
        ) : null}
      </div>
    </Section>
  )
}
