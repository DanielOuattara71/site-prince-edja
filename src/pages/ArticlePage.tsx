import { useParams } from 'react-router'
import { ARTICLES } from '@/acces/journal'
import { useVerificationAbsence } from '@/api/rafraichissement'
import { FicheSquelette } from '@/components/shop/EtatsBoutique'
import { useLangue } from '@/i18n/contexteLangue'
import { txt } from '@/lib/texteLangue'
import { useSeo } from '@/hooks/useSeo'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Devoile } from '@/components/motion/Devoile'
import { Reveal } from '@/components/motion/Reveal'
import { LazyImage } from '@/components/media/LazyImage'
import { TitreAjuste } from '@/components/ui/TitreAjuste'
import { srcsetContenu } from '@/lib/images'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { useJsonLd } from '@/hooks/useSeo'
import { ArticleCard } from '@/components/cards/ArticleCard'
import { formatDate } from '@/lib/format'
import { CorpsRiche } from '@/lib/corpsRiche'

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const { l, langue } = useLangue()
  const article = ARTICLES.find((item) => item.slug === slug)
  const enVerification = useVerificationAbsence(!article, langue)
  const titre = article ? txt(article, 'titre', langue) : ''
  const extrait = article ? txt(article, 'extrait', langue) : ''

  useSeo({
    title: article
      ? `${titre} · Journal · Prince Edja`
      : 'Article introuvable · Journal · Prince Edja',
    description: extrait || undefined,
    // Les sept articles de ce déploiement sont « à venir » : les indexer promettrait
    // une lecture impossible. La page reste consultable et entrera dans l'index dès
    // que `statut` passera à « publié », sans changer une ligne ici.
    indexable: article?.statut === 'publié',
    image: article?.image || undefined,
  })

  useJsonLd(
    article
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: titre,
          description: extrait,
          ...(article.image ? { image: article.image } : {}),
          articleSection: article.categorie,
          datePublished: article.date,
          inLanguage: langue,
          author: { '@type': 'Person', name: 'Prince Edja' },
        }
      : null,
  )

  const lies = article
    ? ARTICLES.filter(
        (autre) =>
          autre.slug !== article.slug &&
          (autre.categorie === article.categorie ||
            autre.tags.pays?.some((pays) => article.tags.pays?.includes(pays)) ||
            autre.tags.projet === article.tags.projet),
      ).slice(0, 3)
    : []

  if (enVerification) return <FicheSquelette />

  if (!article) {
    return (
      <Section tone="light" padded={false} className="pt-32 pb-20 lg:pt-44 lg:pb-28">
        <Container className="space-y-4">
          <h1 className="font-display uppercase text-display-lg">Article introuvable.</h1>
          <Button to="/journal" variant="dark">
            Retour au journal
          </Button>
        </Container>
      </Section>
    )
  }

  return (
    <>
      <Section
        tone="light"
        container={false}
        padded={false}
        className="marge-large pt-32 pb-20 lg:pt-40 lg:pb-28"
      >
        <Breadcrumb titreFinal={titre} />

        <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-5">
          <div className="space-y-3 lg:col-span-10">
            <Eyebrow>{article.categorie}</Eyebrow>
            <TitreAjuste texte={titre} niveau={1} />
          </div>
          <p className="max-w-2xl text-body-lg text-ink-700 lg:col-span-6">{extrait}</p>
          {(article.date || article.lecture) && (
            <p className="text-caption text-ink-500 lg:col-span-4 lg:col-start-9 lg:self-end lg:text-right">
              {[
                article.date ? formatDate(article.date) : null,
                article.lecture ? `${article.lecture} min de lecture` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </div>

        {article.image ? (
          <Devoile retard={0.25} className="mt-10 aspect-4/3 lg:mt-14 lg:aspect-21/9">
            <LazyImage
              src={article.image}
              srcSet={srcsetContenu(article.image)}
              sizes="100vw"
              alt=""
              priority
              className="h-full w-full"
            />
          </Devoile>
        ) : null}

        <div className="mx-auto mt-14 max-w-3xl space-y-8 lg:mt-20">
          {article.corps ? <CorpsRiche corps={article.corps} medias={article.mediasCorps} /> : null}

          {article.pdf ? (
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl border border-sand-200 bg-sand-100 p-6">
              <div className="max-w-md space-y-2">
                <p className="label-caps text-clay-600">Version PDF</p>
                <p className="text-body text-ink-700">
                  {l({
                    fr: 'La maison tient cet article en version imprimable, pour lectrices et lecteurs hors ligne.',
                    en: 'A printable version of this article is available for offline reading.',
                  })}
                </p>
              </div>
              <Button href={article.pdf} external variant="primary">
                {l({ fr: 'Télécharger le PDF', en: 'Download the PDF' })}
              </Button>
            </div>
          ) : article.corps ? null : (
            <div className="space-y-2 rounded-xl border border-sand-200 bg-sand-100 p-6">
              <p className="label-caps text-ink-500">
                {l({ fr: 'Rédaction en cours', en: 'Being written' })}
              </p>
              <p className="text-body text-ink-700">
                {l({
                  fr: "Cet article n'est pas encore publié. Il rejoindra le journal dès que sa rédaction est terminée.",
                  en: 'This article is not published yet. It will join the journal as soon as it is finished.',
                })}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-4">
            <Button to="/journal" variant="dark">
              {l({ fr: 'Tous les articles', en: 'All articles' })}
            </Button>
            <Button to="/contact" variant="ghost-dark">
              {l({ fr: 'Être prévenu de la parution', en: 'Tell me when it is out' })}
            </Button>
          </div>
        </div>
      </Section>

      {lies.length > 0 && (
        <Section tone="light" container={false} className="marge-large bg-sand-150">
          <div className="space-y-10 lg:space-y-14">
            <div className="space-y-2">
              <Eyebrow>{l({ fr: 'À lire ensuite', en: 'Read next' })}</Eyebrow>
              <h2 className="font-display uppercase text-display-lg">
                {l({ fr: 'Articles liés', en: 'Related articles' })}
                <span aria-hidden className="text-clay-500">
                  .
                </span>
              </h2>
              <p className="text-body text-ink-500">
                {l({
                  fr: 'Même thème, même pays ou même projet.',
                  en: 'Same theme, same country or same project.',
                })}
              </p>
            </div>
            <div className="grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {lies.map((autre, rang) => (
                <Reveal key={autre.slug} delay={rang * 0.08}>
                  <ArticleCard
                    article={autre}
                    cadre="aspect-16/10"
                    rang={rang}
                    sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw"
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </Section>
      )}
    </>
  )
}
