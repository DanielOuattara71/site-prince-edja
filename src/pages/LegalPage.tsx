import { useLocation } from 'react-router'
import { useSeo } from '@/hooks/useSeo'
import { useLangue } from '@/i18n/contexteLangue'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { TitreAjuste } from '@/components/ui/TitreAjuste'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { CorpsRiche } from '@/lib/corpsRiche'
import { PAGES_LEGALES, SITE } from '@/acces/site'

export default function LegalPage() {
  const { t, l } = useLangue()
  const { pathname } = useLocation()
  const page = PAGES_LEGALES.find((entree) => entree.chemin === pathname)

  useSeo({
    title: page ? `${page.titre.fr} · Prince Edja` : 'Page introuvable · Prince Edja',
    description: page?.resume.fr,
    // Une page dont le contenu n'existe pas encore n'a rien à faire dans l'index :
    // l'indexer montrerait aux moteurs une coquille vide.
    indexable: Boolean(page?.corps),
  })

  if (!page) {
    return (
      <Section tone="light" padded={false} className="pt-32 pb-20 lg:pt-44 lg:pb-28">
        <Container className="space-y-4">
          <h1 className="font-display uppercase text-display-lg">Page introuvable.</h1>
          <Button to="/" variant="dark">
            {l({ fr: "Retour à l'accueil", en: 'Back to home' })}
          </Button>
        </Container>
      </Section>
    )
  }

  return (
    <Section
      tone="light"
      container={false}
      padded={false}
      className="marge-large pt-32 pb-20 lg:pt-40 lg:pb-28"
    >
      <Breadcrumb titreFinal={l(page.titre)} />

      {/* Le titre reste à gauche pendant la lecture d'un long texte. */}
      <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-5">
        <div className="space-y-5 lg:sticky lg:top-28 lg:col-span-6">
          <Eyebrow>{page.famille}</Eyebrow>
          <TitreAjuste texte={l(page.titre)} niveau={1} />
          <p className="max-w-md text-body-lg text-ink-500">{l(page.resume)}</p>
        </div>

        <div className="max-w-3xl space-y-8 lg:col-span-5 lg:col-start-8">
          {page.corps ? (
            <article className="space-y-6">
              <CorpsRiche corps={page.corps} medias={page.mediasCorps} />
            </article>
          ) : (
            <div className="space-y-3 rounded-xl border border-sand-200 bg-sand-100 p-6 lg:p-8">
              <p className="label-caps text-clay-600">{t('legal.enPreparation')}</p>
              <p className="text-body text-ink-700">
                {t('legal.enPreparationTexte')}{' '}
                <a
                  href={`mailto:${SITE.email}`}
                  className="font-semibold text-clay-600 underline underline-offset-4"
                >
                  {SITE.email}
                </a>
              </p>
            </div>
          )}

          <Button to="/contact" variant="dark">
            {t('legal.contactLien')}
          </Button>
        </div>
      </div>
    </Section>
  )
}
