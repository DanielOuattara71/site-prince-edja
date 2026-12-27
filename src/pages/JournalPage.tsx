import { useState } from 'react'
import { ARTICLES } from '@/acces/journal'
import { categoriesAffichees } from '@/lib/categories'
import { cn } from '@/lib/cn'
import { useSeo } from '@/hooks/useSeo'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { ArticleCard, ArticleEnGrand } from '@/components/cards/ArticleCard'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { useLangue } from '@/i18n/contexteLangue'

const LARGE = {
  colonnes: 'lg:col-span-7',
  // Les deux formats donnent la même hauteur : les titres d'une rangée sont alignés.
  cadre: 'aspect-16/10',
  sizes: '(min-width: 64rem) 58vw, 100vw',
}
const ETROITE = {
  colonnes: 'lg:col-span-5',
  cadre: 'aspect-16/10 lg:aspect-8/7',
  sizes: '(min-width: 64rem) 42vw, 100vw',
}
/** Grille de magazine : large puis étroite, et l'inverse à la rangée suivante. */
const PLACES = [LARGE, ETROITE, ETROITE, LARGE]

export default function JournalPage() {
  const { l, t } = useLangue()
  useSeo({
    title: l({ fr: 'Journal · Idées & récits', en: 'Journal · Ideas & stories' }),
    description: l({
      fr: 'Tourisme, culture, nation branding, hospitalité et mémoires africaines : le journal de Prince Edja.',
      en: 'Tourism, culture, nation branding, hospitality and African memories: Prince Edja’s journal.',
    }),
  })

  const [filtre, setFiltre] = useState<string | null>(null)

  const categories = categoriesAffichees(
    'article',
    ARTICLES.map((a) => a.categorie),
  )
  const [featured] = ARTICLES
  // La une est filtrée avec les autres. L'exclure de la liste affichait la carte
  // « à la une » d'une catégorie en même temps que « aucun article dans cette
  // catégorie » — la page se contredisait elle-même. Sans filtre, la grille reprend
  // la liste privée de cette une, sinon elle s'afficherait deux fois.
  const visibles = filtre
    ? ARTICLES.filter((article) => article.categorie === filtre)
    : ARTICLES.slice(1)

  return (
    <>
      <Section
        tone="light"
        padded={false}
        container={false}
        className="marge-large relative isolate overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-28"
      >
        {/* Le journal est une page de lecture : les anneaux restent dans la marge
            droite du titre, à 5 %, loin des textes et de la une. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <AfricanPattern
            motif="circulaire-03"
            opacite={0.05}
            className="-right-24 -top-24 hidden h-80 w-80 lg:block"
          />
        </div>

        <Eyebrow className="mb-3">{l({ fr: 'Le journal', en: 'Journal' })}</Eyebrow>
        <TitrePlein
          texte={l({ fr: 'Idées & récits', en: 'Ideas & stories' })}
          uneLigne="ordinateur"
          point
          className="[--corps-max:6rem] lg:[--corps-max:34svh]"
        />
        <Reveal delay={0.1} className="mt-8 grid lg:mt-10 lg:grid-cols-12 lg:gap-5">
          <p className="max-w-2xl text-body-lg text-ink-700 lg:col-span-5 lg:col-start-8">
            {l({
              fr: 'Plus de trente pays. Une seule Afrique. Chaque voyage devient une rencontre, une image et une histoire à transmettre.',
              en: 'More than thirty countries. One Africa. Every journey becomes an encounter, an image, and a story to share.',
            })}
          </p>
        </Reveal>

        {/* La une ne tient sa place qu'aucun filtre actif : sinon elle doublonne avec
            la grille filtrée. */}
        {!filtre && featured && (
          <div className="mt-16 lg:mt-20">
            <p className="label-caps mb-6 text-clay-600">{l({ fr: 'À la une', en: 'Featured' })}</p>
            <ArticleEnGrand article={featured} />
          </div>
        )}
      </Section>

      <Section tone="light" container={false} className="marge-large bg-sand-150">
        {/* Un filtre n'a de sens qu'avec des catégories de l'admin (src/lib/categories.ts). */}
        {categories.length > 0 && (
          <div className="mb-14 flex flex-wrap gap-2">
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
              {l({ fr: 'Tous les articles', en: 'All articles' })}
            </button>
            {categories.map(({ nom: categorie }) => (
              <button
                key={categorie}
                type="button"
                onClick={() => setFiltre(categorie === filtre ? null : categorie)}
                aria-pressed={filtre === categorie}
                className={cn(
                  'min-h-11 rounded-full border px-4 text-caption font-semibold transition-colors duration-(--d-fast)',
                  filtre === categorie
                    ? 'border-night-900 bg-night-900 text-cream-100'
                    : 'border-sand-300 text-ink-700 hover:bg-sand-200',
                )}
              >
                {categorie}
              </button>
            ))}
          </div>
        )}

        {/* Remontée à chaque changement de filtre : sans elle, une image déjà passée à l'écran
            ne se dévoile plus. */}
        <div
          key={filtre ?? 'tous-les-articles'}
          className="grid gap-x-5 gap-y-14 lg:grid-cols-12 lg:gap-y-24"
        >
          {visibles.map((article, i) => {
            const place = PLACES[i % PLACES.length]!
            return (
              <Reveal key={article.slug} delay={(i % 2) * 0.08} className={place.colonnes}>
                <ArticleCard
                  article={article}
                  niveau={2}
                  cadre={place.cadre}
                  rang={i % 2}
                  sizes={place.sizes}
                />
              </Reveal>
            )
          })}
        </div>

        {visibles.length === 0 && !(featured && !filtre) && (
          <p className="text-body text-ink-500">{t('journal.aucunArticle')}</p>
        )}
      </Section>
    </>
  )
}
