import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { txt } from '@/lib/texteLangue'
import { largeurTitre } from '@/lib/titre-plein'
import { entreGuillemets } from '@/lib/typographie'
import { useLangue } from '@/i18n/contexteLangue'
import type { PressItem } from '@/types'
import { PRESS } from '@/acces/preuves'
import { useSeo } from '@/hooks/useSeo'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/motion/Reveal'
import { Stagger } from '@/components/motion/Stagger'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { DistinctionsCarousel } from '@/components/sections/about/DistinctionsCarousel'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'

/**
 * Kit presse du CDC. Rien n'est rédigé ici : la maison fournit les textes et les fichiers, et
 * chaque bloc apparaît dès qu'il a un contenu (au branchement, ces listes viendront de l'admin).
 */
const BIOS: { titre: string; aide: string; texte: string | null }[] = [
  { titre: 'Bio 50 mots', aide: 'Pour un générique ou un carton.', texte: null },
  { titre: 'Bio 150 mots', aide: 'Pour un article ou une fiche festival.', texte: null },
  { titre: 'Bio longue', aide: 'Pour un dossier de presse complet.', texte: null },
]

const ELEMENTS_MARQUE: { nom: string; fichier: string | null }[] = [
  { nom: 'Portraits HD', fichier: null },
  { nom: 'Logos', fichier: null },
  { nom: 'Éléments de marque', fichier: null },
]

/** Médias, panels, conférences : date et support, aucune entrée sans source. */
const APPARITIONS: { titre: string; support: string; date: string }[] = []

/** L'article en avant : celui coché « à la une » dans l'admin, sinon le premier de la liste. */
function ArticleEnAvant({ item }: { item: PressItem }) {
  const { l, langue } = useLangue()
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      className="group grid gap-x-5 gap-y-8 bg-clay-700 p-6 text-cream-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600 lg:grid-cols-12 lg:items-end lg:p-10"
    >
      <div className="lg:col-span-7">
        <p className="label-caps">
          {l({ fr: 'À la une', en: 'Featured' })} · {item.date}
        </p>
        <div
          className="titre-ajuste titre-ajuste--geant mt-4"
          style={{ '--largeur': largeurTitre(item.source).toFixed(3) } as CSSProperties}
        >
          <p className="font-display uppercase">{item.source}</p>
        </div>
      </div>
      <div className="lg:col-span-5">
        <h2 className="font-display uppercase text-balance text-heading-md">
          {txt(item, 'titre', langue)}
        </h2>
        <p className="mt-3 max-w-xl text-body-lg">{txt(item, 'resume', langue)}</p>
        {item.citation ? (
          <blockquote className="mt-6 max-w-xl border-l-2 border-gold-400 pl-5 font-quote italic text-heading-sm">
            {entreGuillemets(item.citation)}
          </blockquote>
        ) : null}
        <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-button font-semibold">
          {l({ fr: 'Lire l’article', en: 'Read the article' })}
          <ArrowUpRight
            aria-hidden
            className="size-4 transition-transform duration-(--d-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>
    </a>
  )
}

function PressCard({ item, index }: { item: PressItem; index: number }) {
  const { langue } = useLangue()
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      className="group grid grid-cols-[3rem_1fr] items-baseline gap-y-3 border-t border-sand-300 py-8 transition-colors duration-(--d-base) hover:border-clay-500 lg:grid-cols-12 lg:gap-x-5 lg:py-10"
    >
      <span aria-hidden className="font-display text-heading-sm text-clay-600 tnum">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="lg:col-span-5">
        <p className="font-display uppercase text-balance text-heading-md text-ink-900 transition-colors duration-(--d-base) group-hover:text-clay-600">
          {item.source}
        </p>
        <p className="label-caps mt-2 text-ink-500">{item.date}</p>
      </div>
      <div className="col-start-2 lg:col-span-6 lg:col-start-7">
        <h2 className="font-display uppercase text-heading-sm text-ink-900">
          {txt(item, 'titre', langue)}
        </h2>
        <p className="mt-2 max-w-xl text-body text-ink-700">{txt(item, 'resume', langue)}</p>
      </div>
    </a>
  )
}

export default function PressPage() {
  const { l } = useLangue()
  const enAvant = PRESS.find((item) => item.aLaUne) ?? PRESS[0]
  useSeo({
    title: l({ fr: 'Médias & Presse · Prince Edja', en: 'Media & Press · Prince Edja' }),
    description: l({
      fr: 'Interviews, portraits et distinctions : TV5MONDE, Fraternité Matin, Ministère du Tourisme, Afrique Magazine et plus.',
      en: 'Interviews, portraits and awards: TV5MONDE, Fraternité Matin, Ministry of Tourism, Afrique Magazine and more.',
    }),
  })

  return (
    <>
      <Section
        tone="light"
        container={false}
        padded={false}
        className="marge-large relative isolate overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-28"
      >
        {/* Spirale dans la marge droite, plus basse que les anneaux du Journal :
            même registre, composition différente. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <AfricanPattern
            motif="spiral-02"
            opacite={0.04}
            className="-right-20 top-40 hidden h-72 w-72 lg:block"
          />
        </div>

        <Breadcrumb className="mb-8" />

        <div className="max-w-3xl space-y-6">
          <Eyebrow>{l({ fr: 'Revue de presse', en: 'Press review' })}</Eyebrow>
          <h1 className="font-display uppercase text-display-lg">
            {l({ fr: 'Médias & presse', en: 'Media & press' })}
            <span aria-hidden className="text-clay-500">
              .
            </span>
          </h1>
          <p className="max-w-2xl text-body-lg text-ink-500">
            {l({
              fr: 'Interviews, portraits, distinctions et récits autour du travail de Prince Edja.',
              en: 'Interviews, portraits, awards and stories about Prince Edja’s work.',
            })}
          </p>
        </div>

        {enAvant && (
          <Reveal className="mt-14 lg:mt-20">
            <ArticleEnAvant item={enAvant} />
          </Reveal>
        )}

        <div className="mt-14 border-b border-sand-300 lg:mt-20">
          <Stagger>
            {PRESS.filter((item) => item !== enAvant).map((item, index) => (
              <PressCard key={item.url} item={item} index={index} />
            ))}
          </Stagger>
        </div>
      </Section>

      {/* Les distinctions vivent ici, et nulle part ailleurs : « Presse & distinctions »
        est une seule entrée de navigation, elle couvre les deux. Hors du Container, sa
        piste touche les bords de la fenêtre comme le carrousel de la boutique. */}
      <DistinctionsCarousel
        titre={l({ fr: 'Des moments qui comptent', en: 'Moments that matter' })}
        lead={l({
          fr: 'Distinctions et moments forts du parcours.',
          en: 'Awards and highlights of the journey.',
        })}
      />

      <Section tone="light" className="bg-sand-150">
        <Container>
          {/* Bios presse, éléments de marque, apparitions : chaque bloc n'apparaît qu'avec
            du contenu fourni par la maison. Des cadres « à fournir » étaient des textes
            d'atelier (audit V2-03, décision § 8.5). */}
          {BIOS.some((bio) => bio.texte) && (
            <div className="mb-20 space-y-8">
              <div className="space-y-2">
                <Eyebrow>Bios presse</Eyebrow>
                <h2 className="font-display uppercase text-display-lg">
                  Trois longueurs
                  <span aria-hidden className="text-clay-500">
                    .
                  </span>
                </h2>
              </div>
              <Stagger className="grid gap-6 lg:grid-cols-3">
                {BIOS.filter((bio) => bio.texte).map((bio) => (
                  <div key={bio.titre} className="rounded-xl border border-sand-300 p-6">
                    <h3 className="font-display uppercase text-heading-sm text-ink-900">
                      {bio.titre}
                    </h3>
                    <p className="mt-2 text-caption text-ink-500">{bio.aide}</p>
                    <p className="mt-4 text-body text-ink-700">{bio.texte}</p>
                  </div>
                ))}
              </Stagger>
            </div>
          )}

          {ELEMENTS_MARQUE.some((element) => element.fichier) && (
            <div className="mb-20 space-y-8">
              <div className="space-y-2">
                <Eyebrow>{l({ fr: 'Éléments de marque', en: 'Brand assets' })}</Eyebrow>
                <h2 className="font-display uppercase text-display-lg">
                  {l({ fr: 'Portraits, logos, éléments', en: 'Portraits, logos, assets' })}
                  <span aria-hidden className="text-clay-500">
                    .
                  </span>
                </h2>
              </div>
              <ul className="flex flex-wrap gap-3">
                {ELEMENTS_MARQUE.map((element) =>
                  element.fichier ? (
                    <li key={element.nom}>
                      <Button href={element.fichier} external variant="ghost-dark">
                        {element.nom}
                      </Button>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          )}

          {APPARITIONS.length > 0 && (
            <div className="mb-20 space-y-8">
              <div className="space-y-2">
                <Eyebrow>Apparitions</Eyebrow>
                <h2 className="font-display uppercase text-display-lg">
                  {l({ fr: 'Médias, panels, conférences', en: 'Media, panels, talks' })}
                  <span aria-hidden className="text-clay-500">
                    .
                  </span>
                </h2>
              </div>
              <ul className="border-b border-sand-200">
                {APPARITIONS.map((apparition) => (
                  <li
                    key={`${apparition.date}-${apparition.titre}`}
                    className="border-t border-sand-200 py-5"
                  >
                    <p className="label-caps text-ink-500">
                      {apparition.support} · {apparition.date}
                    </p>
                    <p className="mt-1 text-body text-ink-900">{apparition.titre}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Reveal>
            <div className="grain flex flex-col items-start justify-between gap-8 rounded-xl bg-night-800 p-10 text-cream-100 sm:flex-row sm:items-center lg:p-12">
              <div className="max-w-xl space-y-3">
                <p className="label-caps text-gold-400">Presse & programmation</p>
                <h2 className="font-display uppercase text-heading-md">
                  {l({
                    fr: 'Interviews, festivals et interventions',
                    en: 'Interviews, festivals and talks',
                  })}
                  <span aria-hidden className="text-clay-500">
                    .
                  </span>
                </h2>
                <p className="text-body text-cream-100/70">
                  {l({
                    fr: 'Plateaux, portraits, accréditations et demande d’images : l’équipe revient vers vous rapidement.',
                    en: 'Studio interviews, portraits, accreditations and image requests: the team will get back to you soon.',
                  })}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                {/* Press kit : un bouton s'ajoute ici quand le fichier existe. */}
                <Button
                  href="mailto:contact@ohenetour.com?subject=Demande%20m%C3%A9dia%20-%20Prince%20Edja"
                  variant="primary"
                >
                  {l({ fr: 'Contacter l’équipe', en: 'Contact the team' })}
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  )
}
