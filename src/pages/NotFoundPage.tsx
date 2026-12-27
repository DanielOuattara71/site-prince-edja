import { useSeo } from '@/hooks/useSeo'
import { ENTREES_404 } from '@/acces/site'
import { useLangue } from '@/i18n/contexteLangue'
import { Section } from '@/components/layout/Section'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { Button } from '@/components/ui/Button'
import { RechercheGlobale } from '@/components/layout/RechercheGlobale'

/**
 * 404 utile.
 *
 * Une page d'erreur a deux jobs : dire que l'adresse est fausse, et **rendre la main**.
 * Un lien « retour à l'accueil » oblige à recommencer toute la navigation ; trois
 * entrées principales et la recherche laissent repartir du bon endroit.
 */
export default function NotFoundPage() {
  const { t, l } = useLangue()

  useSeo({
    title: 'Page introuvable · Prince Edja',
    description: l({
      fr: "Cette page n'existe pas ou plus. Retrouvez les histoires, la série X'PLORE et Edja Shop.",
      en: "This page does not exist, or no longer does. Find the stories, the X'PLORE series and Edja Shop.",
    }),
    indexable: false,
  })

  return (
    <Section
      tone="light"
      padded={false}
      container={false}
      className="marge-large relative isolate flex min-h-svh flex-col justify-center overflow-hidden bg-sand-50 pt-32 pb-16"
    >
      <AfricanPattern
        motif="symetrique-04"
        couleur="var(--color-clay-600)"
        opacite={0.12}
        className="-right-[18%] top-[16%] -z-10 aspect-square h-1/2 lg:right-[5%] lg:h-3/4"
      />
      <TitrePlein
        texte="404"
        point
        trait={false}
        className="[--corps-max:9rem] lg:[--corps-max:42svh]"
      />
      <p className="mt-4 max-w-md text-body-lg text-ink-700">{t('p404.texte')}</p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button to="/" variant="primary">
          {t('p404.ou')}
        </Button>
        {ENTREES_404.map((entree) => (
          <Button key={entree.to} to={entree.to} variant="ghost-dark" magnetic={false}>
            {l(entree.libelle)}
          </Button>
        ))}
        {/* Section claire : la recherche est en ton clair, sinon son encre se pose sur
            l'ivoire et disparaît. */}
        <RechercheGlobale tone="clair" />
      </div>
    </Section>
  )
}
