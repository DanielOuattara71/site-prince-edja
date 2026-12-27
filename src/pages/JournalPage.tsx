import { useState } from 'react'
import { useArticles } from '@/api/useArticles'
import { categoriesAffichees } from '@/lib/categories'
import { cn } from '@/lib/cn'
import { useSeo } from '@/hooks/useSeo'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/motion/Reveal'
import { Stagger } from '@/components/motion/Stagger'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { ArticleCard } from '@/components/cards/ArticleCard'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { useLangue } from '@/i18n/contexteLangue'

export default function JournalPage() {
  const { articles } = useArticles()
  const { langue, t } = useLangue()
  const en = langue === 'en'
  useSeo({
    title: 'Journal · Idées & récits',
    description:
      'Tourisme, culture, nation branding, hospitalité et mémoires africaines : le journal de Prince Edja.',
  })

  const [filtre, setFiltre] = useState<string | null>(null)

  const [featured] = articles
  // La une est filtrée avec les autres. L'exclure de la liste affichait la carte
  // « à la une » d'une catégorie en même temps que « aucun article dans cette
  // catégorie » — la page se contredisait elle-même. Sans filtre, la grille reprend
  // la liste privée de cette une, sinon elle s'afficherait deux fois.
  const visibles = filtre
    ? articles.filter((article) => article.categorie === filtre)
    : articles.slice(1)

  return (
    <>
      <Section
        tone="light"
        padded={false}
        className="relative isolate overflow-hidden pt-32 pb-20 lg:pt-44 lg:pb-28"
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

        <Container>
          <div className="max-w-3xl space-y-6">
            <Eyebrow>{en ? 'Journal' : 'Le journal'}</Eyebrow>
            <h1 className="font-display uppercase text-display-lg">
              {en ? 'Ideas & stories' : 'Idées & récits'}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h1>
            <p className="max-w-2xl text-body-lg text-ink-500">
              {en
                ? 'More than thirty countries. One Africa. Every journey becomes an encounter, an image, and a story to share.'
                : 'Plus de trente pays. Une seule Afrique. Chaque voyage devient une rencontre, une image et une histoire à transmettre.'}
            </p>
          </div>

          {/* La une ne tient sa place qu'aucun filtre actif : sinon elle doublonne avec
              la grille filtrée. */}
          {!filtre && (
            <Reveal className="mt-20 border-t border-sand-200 pt-14">
              <p className="label-caps mb-8 text-clay-600">{en ? 'Featured' : 'À la une'}</p>
              <ArticleCard article={featured} featured priority niveau={2} />
            </Reveal>
          )}

          <div className="mt-20 border-t border-sand-200 pt-14">
            <div className="mb-10 flex flex-wrap gap-2">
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
                {en ? 'All articles' : 'Tous les articles'}
              </button>
              {/* Les catégories de l'admin, visibles et non vides (src/lib/categories.ts). */}
              {categoriesAffichees(
                'article',
                articles.map((a) => a.categorie),
              ).map(({ nom: categorie }) => (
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

            {/* Remontée à chaque changement de filtre : Stagger ne révèle ses enfants
                qu'une seule fois (whileInView + once). Sans remontée, les emplacements
                qui réapparaissent après un filtre héritent de `hidden` (opacity: 0)
                et restent à jamais invisibles. */}
            <Stagger
              key={filtre ?? 'tous-les-articles'}
              className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
            >
              {visibles.map((article) => (
                <ArticleCard key={article.slug} article={article} niveau={2} />
              ))}
            </Stagger>

            {visibles.length === 0 && (
              <p className="text-body text-ink-500">
                {t('journal.aucunArticle')}
              </p>
            )}
          </div>
        </Container>
      </Section>

    </>
  )
}
