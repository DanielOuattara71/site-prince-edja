import { useMemo, useState } from 'react'
import { PROJETS } from '@/acces/projets'
import { categoriesAffichees } from '@/lib/categories'
import { useSeo } from '@/hooks/useSeo'
import { useLangue } from '@/i18n/contexteLangue'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { ProjetCard, ProjetEnGrand } from '@/components/cards/ProjetCard'
import { Reveal } from '@/components/motion/Reveal'
import { Stagger } from '@/components/motion/Stagger'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { cn } from '@/lib/cn'
import { img } from '@/lib/images'
import { photoOuRepli } from '@/acces/photos'

/**
 * Filtres : les catégories de projets créées dans l'admin, visibles et non vides (règle du
 * client, 06/11/2026). Les projets disponibles sont en grand, ceux en préparation plus discrets ;
 * l'ordre est celui de l'admin.
 */
export default function HistoiresPage() {
  const { t, l, langue } = useLangue()
  const HERO_HISTOIRES = photoOuRepli(
    'histoires.bandeau',
    img(`images/hero/contemplation-sur-la-vallee-doree.jpg`),
  )
  const categoriesProjets = useMemo(
    () =>
      categoriesAffichees(
        'projet',
        PROJETS.map((projet) => projet.categorie),
      ),
    [PROJETS],
  )
  const [filtre, setFiltre] = useState<string | null>(null)

  useSeo({
    title: l({
      fr: 'Histoires · La plateforme documentaire · Prince Edja',
      en: 'Stories · The documentary platform · Prince Edja',
    }),
    description: l({
      fr: 'Documentaires, séries, histoire, patrimoine, tourisme et archives : les projets de Prince Edja, du terrain à l’écran.',
      en: 'Documentaries, series, history, heritage, tourism and archives: Prince Edja’s projects, from the field to the screen.',
    }),
  })

  const aLaUne = PROJETS.find((projet) => !projet.aFournir)
  // La une est filtrée avec les autres, et retirée de la grille seulement quand aucun
  // filtre n'est actif. L'exclure en permanence figeait au-dessus de la liste des
  // projets qui auraient dû y apparaître.
  const autres = useMemo(
    () => PROJETS.filter((projet) => filtre || projet.slug !== aLaUne?.slug),
    [aLaUne?.slug, filtre],
  )
  const visibles = filtre ? autres.filter((projet) => projet.categorie === filtre) : autres
  const enGrand = visibles.filter((projet) => projet.statut === 'disponible')
  const enPreparation = visibles.filter((projet) => projet.statut !== 'disponible')

  return (
    <>
      <Section
        tone="dark"
        padded={false}
        className="relative isolate overflow-hidden pt-32 pb-20 lg:pt-44 lg:pb-28"
      >
        {/* Photo panoramique : la moitié droite du hero, bord gauche dissous dans la
            nuit. Le fondu part de la gauche du bloc photo — aucune frontière nette
            entre la nuit du titre et le lever de soleil. */}
        <div aria-hidden className="absolute inset-y-0 right-0 w-full lg:w-[58%]">
          <ParallaxImage
            src={HERO_HISTOIRES.src}
            srcSet={HERO_HISTOIRES.srcSet}
            sizes="(min-width: 1024px) 58vw, 100vw"
            alt=""
            priority
            range={6}
            className="h-full w-full"
            imgClassName="object-[10%_50%]"
          />
          <div className="overlay-hero-lateral absolute inset-0" />
          {/* Sous lg, le texte couvre toute la largeur : un voile simple fonce la
              photo, le dégradé latéral seul ne suffit pas pour le titre. */}
          <div className="absolute inset-0 bg-night-900/60 lg:hidden" />
        </div>

        <Container className="relative z-10 space-y-6">
          <h1 className="font-display uppercase text-display-lg text-cream-100">
            {langue === 'en' ? 'Stories' : l({ fr: 'Des histoires', en: 'Stories' })}
            <br />
            {langue === 'en' ? 'that travel' : 'qui voyagent'}
            <span aria-hidden className="text-clay-500">
              .
            </span>
          </h1>
          <p className="max-w-2xl text-body-lg text-cream-100/75">{t('histoires.chapo')}</p>
        </Container>
      </Section>

      {aLaUne && (
        <Section
          tone="light"
          container={false}
          padded={false}
          className="marge-large bg-sand-150 py-20 lg:py-28"
        >
          <Reveal>
            <p className="label-caps mb-6 text-clay-600">{t('histoires.aLaUne')}</p>
          </Reveal>
          <ProjetEnGrand projet={aLaUne} rang={0} />
        </Section>
      )}

      <Section tone="light" container={false} className="marge-large">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFiltre(null)}
            aria-pressed={filtre === null}
            className={cn(
              'min-h-11 rounded-full border px-4 text-caption font-semibold transition-colors duration-(--d-fast)',
              filtre === null
                ? 'border-night-900 bg-night-900 text-cream-100'
                : 'border-sand-300 text-ink-700 hover:bg-sand-200',
            )}
          >
            {l({ fr: 'Tous les projets', en: 'All projects' })}
          </button>
          {categoriesProjets.map(({ nom }) => (
            <button
              key={nom}
              type="button"
              onClick={() => setFiltre(nom === filtre ? null : nom)}
              aria-pressed={filtre === nom}
              className={cn(
                'min-h-11 rounded-full border px-4 text-caption font-semibold transition-colors duration-(--d-fast)',
                filtre === nom
                  ? 'border-night-900 bg-night-900 text-cream-100'
                  : 'border-sand-300 text-ink-700 hover:bg-sand-200',
              )}
            >
              {nom}
            </button>
          ))}
        </div>

        {enGrand.map((projet, index) => (
          <div key={projet.slug} className="mt-14 lg:mt-20">
            <ProjetEnGrand
              projet={projet}
              rang={index + 1}
              niveau={3}
              sens={index % 2 === 0 ? 'droite' : 'gauche'}
            />
          </div>
        ))}

        {/* Remontée à chaque changement de filtre : Stagger ne révèle ses enfants
              qu'une seule fois (whileInView + once). Sans remontée, les emplacements
              qui apparaissent après le premier déclenchement héritent de `hidden`
              (opacity: 0) et restent à jamais invisibles. */}
        {enPreparation.length > 0 && (
          <Stagger
            key={filtre ?? 'tous-les-projets'}
            className="mt-20 grid grid-cols-2 gap-x-3 gap-y-12 border-t border-sand-300 pt-8 lg:mt-28 lg:grid-cols-4 lg:gap-x-5"
          >
            {enPreparation.map((projet, index) => (
              <ProjetCard key={projet.slug} projet={projet} rang={index + 1} />
            ))}
          </Stagger>
        )}

        {/* Sans filtre, une grille vide veut dire que le seul projet est déjà à la une. */}
        {visibles.length === 0 && filtre !== null && (
          <p className="mt-14 text-body text-ink-500">
            {l({
              fr: 'Aucun projet dans ce filtre pour l’instant.',
              en: 'No project in this filter yet.',
            })}
          </p>
        )}

        <div className="mt-20 grid gap-4 border-t border-sand-300 pt-8 lg:mt-28 lg:grid-cols-12 lg:gap-5">
          <h2 className="font-display uppercase text-heading-md text-ink-900 lg:col-span-5">
            {t('histoires.festivals')}
          </h2>
          <p className="max-w-2xl text-body-lg text-ink-700 lg:col-span-6 lg:col-start-7">
            {l({
              fr: 'Les sélections, récompenses et dates de projection seront annoncées ici.',
              en: 'Selections, awards and screening dates will be announced here.',
            })}
          </p>
        </div>
      </Section>
    </>
  )
}
