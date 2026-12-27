import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { visuelDuProjet, type Projet } from '@/acces/projets'
import { ImageSite } from '@/components/media/ImageSite'
import { TuileAVenir } from '@/components/motifs/TuileAVenir'
import { Devoile } from '@/components/motion/Devoile'
import { Reveal } from '@/components/motion/Reveal'
import { TitreAjuste } from '@/components/ui/TitreAjuste'
import { useLangue } from '@/i18n/contexteLangue'
import { cn } from '@/lib/cn'
import { txt } from '@/lib/texteLangue'

const ZOOM =
  'h-full w-full object-cover transition-transform duration-(--d-reveal) ease-expo group-hover:scale-[1.03]'

/** L'affiche du projet, ou un motif de la maison tant qu'elle n'existe pas. */
function Visuel({ projet, rang, sizes }: { projet: Projet; rang: number; sizes: string }) {
  const { l, langue } = useLangue()
  const image = visuelDuProjet(projet)
  return (
    <>
      {image ? (
        <ImageSite
          src={image}
          alt={txt(projet, 'titre', langue)}
          sizes={sizes}
          // Le projet à la une (rang 0) dépasse déjà sur le premier écran.
          loading={rang === 0 ? 'eager' : 'lazy'}
          decoding="async"
          className={ZOOM}
        />
      ) : (
        <TuileAVenir rang={rang} mention={l({ fr: 'Affiche à venir', en: 'Cover coming soon' })} />
      )}
      {projet.aFournir && (
        <span className="label-caps absolute left-3 top-3 rounded-full bg-night-900/85 px-3 py-1.5 text-cream-100">
          {l({ fr: 'À venir', en: 'Coming soon' })}
        </span>
      )}
    </>
  )
}

/** Un projet sans contenu n'a pas de fiche : sa carte reste une annonce, sans lien mort. */
function Cadre({
  projet,
  className,
  children,
}: {
  projet: Projet
  className: string
  children: ReactNode
}) {
  if (projet.aFournir) return <div className={className}>{children}</div>
  return (
    <Link
      to={projet.route ?? `/xplore/${projet.slug}`}
      className={cn(
        'group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600',
        className,
      )}
    >
      {children}
    </Link>
  )
}

interface ProjetCardProps {
  projet: Projet
  rang: number
  niveau?: 2 | 3
  /** Photo à gauche et large, ou à droite et en hauteur. */
  sens?: 'gauche' | 'droite'
}

/** Projet mis en avant : une grande image et un grand titre, sans cadre. */
export function ProjetEnGrand({ projet, rang, niveau = 2, sens = 'gauche' }: ProjetCardProps) {
  const { l, langue } = useLangue()
  const droite = sens === 'droite'
  return (
    <Cadre projet={projet} className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-5">
      <Devoile
        className={cn(
          droite
            ? 'aspect-4/5 lg:order-2 lg:col-span-5 lg:col-start-8'
            : 'aspect-4/3 lg:col-span-8 lg:aspect-16/10',
        )}
      >
        <Visuel
          projet={projet}
          rang={rang}
          sizes={droite ? '(min-width: 64rem) 42vw, 100vw' : '(min-width: 64rem) 66vw, 100vw'}
        />
      </Devoile>
      <Reveal delay={0.08} className={droite ? 'lg:col-span-6' : 'lg:col-span-4 lg:pl-5'}>
        <div className="space-y-5">
          <TitreAjuste texte={txt(projet, 'titre', langue)} niveau={niveau} point />
          <p className="max-w-xl text-body-lg text-ink-700">{txt(projet, 'accroche', langue)}</p>
          <p className="label-caps text-ink-500">
            {[projet.categorie, projet.format, projet.annee].filter(Boolean).join(' · ')}
          </p>
          {projet.aFournir ? null : (
            <span className="inline-flex min-h-11 items-center gap-2 text-button font-semibold text-clay-600">
              {l({ fr: 'Voir le projet', en: 'View project' })}
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-(--d-fast) group-hover:translate-x-1"
              />
            </span>
          )}
        </div>
      </Reveal>
    </Cadre>
  )
}

/** Projet en préparation : une petite carte, plus discrète. */
export function ProjetCard({ projet, rang }: { projet: Projet; rang: number }) {
  const { langue } = useLangue()
  return (
    <article className="h-full">
      <Cadre projet={projet} className="flex h-full flex-col">
        <div className="relative aspect-4/3 overflow-hidden bg-sand-200">
          <Visuel projet={projet} rang={rang} sizes="(min-width: 64rem) 23vw, 46vw" />
        </div>
        <h3 className="mt-4 font-display uppercase text-heading-sm text-ink-900 transition-colors duration-(--d-base) group-hover:text-clay-600">
          {txt(projet, 'titre', langue)}
        </h3>
        <p className="mt-2 text-caption text-ink-700">{txt(projet, 'accroche', langue)}</p>
        <p className="label-caps mt-auto pt-3 text-ink-500">
          {[projet.format, projet.annee, projet.pays[0], projet.statut].filter(Boolean).join(' · ')}
        </p>
      </Cadre>
    </article>
  )
}
