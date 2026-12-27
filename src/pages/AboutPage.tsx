import type { Libelle } from '@/acces/site'
import { txt } from '@/lib/texteLangue'
import { useLangue } from '@/i18n/contexteLangue'
import { SITE } from '@/acces/site'
import { DISTINCTIONS, MILESTONES } from '@/acces/preuves'
import { useSeo } from '@/hooks/useSeo'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/motion/Reveal'
import { Stagger } from '@/components/motion/Stagger'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { photoOuRepli } from '@/acces/photos'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { Audience } from '@/components/sections/about/Audience'
import { Offres } from '@/components/sections/about/Offres'
import { FormulaireB2B } from '@/components/about/FormulaireB2B'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { img } from '@/lib/images'

/*
 * Étapes que le CDC attend dans la timeline et que les données ne portent pas encore :
 * Formation, Création de contenu, OHENE, Productions, Conférences, Projets actuels. Elles ne
 * sont plus annoncées sur la page (« Étapes encore à documenter… » était un texte d'atelier,
 * audit V2-03, décision § 8.5) : elles y entreront avec leurs sources, dans `MILESTONES`.
 */

/**
 * Les cinq engagements du CDC : les thèmes sont nommés par le CDC, leurs textes restent à écrire
 * avec la maison. Un engagement sans texte s'affiche avec son titre seul.
 */
const ENGAGEMENTS: { titre: Libelle; texte: string }[] = [
  { titre: { fr: 'La culture', en: 'Culture' }, texte: '' },
  { titre: { fr: 'La transmission', en: 'Passing it on' }, texte: '' },
  { titre: { fr: 'Le tourisme', en: 'Tourism' }, texte: '' },
  { titre: { fr: 'La mémoire', en: 'Memory' }, texte: '' },
  { titre: { fr: 'L’image du continent', en: 'The continent’s image' }, texte: '' },
]

/** Sommaire de la page : tout tient sur un seul écran, les sections restent atteignables. */
const SOMMAIRE = [
  { ancre: 'parcours', libelle: { fr: 'Le parcours', en: 'The journey' } },
  { ancre: 'engagements', libelle: { fr: 'Ce que je défends', en: 'What I stand for' } },
  { ancre: 'audience', libelle: { fr: 'Audience', en: 'Audience' } },
  { ancre: 'offres', libelle: { fr: 'Offres', en: 'Offers' } },
  { ancre: 'collaborer', libelle: { fr: 'Collaborer', en: 'Work together' } },
]

export default function AboutPage() {
  const { l, langue } = useLangue()
  useSeo({
    title: l({ fr: 'À propos · Prince Edja', en: 'About · Prince Edja' }),
    description:
      l({ fr: 'Parcours, mission, audience, offres et collaborations de Prince Edja : briser les clichés, préserver la mémoire et faire du tourisme un pont entre les peuples.', en: 'Journey, mission, audience, offers and collaborations of Prince Edja: breaking clichés, preserving memory and making tourism a bridge between peoples.' }),
  })
  const portrait = photoOuRepli(
    'apropos.portrait',
    img(`images/a-propos/portrait-edja.jpg`),
  )

  return (
    <>
      <Section tone="light" padded={false} className="pt-32 pb-20 lg:pt-44 lg:pb-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="space-y-6 lg:col-span-7">
              <Eyebrow>Prince Edja</Eyebrow>
              <h1 className="font-display uppercase text-display-lg">
                {l({ fr: 'Raconter l’Afrique depuis l’Afrique', en: 'Telling Africa from Africa' })}
                <span aria-hidden className="text-clay-500">
                  .
                </span>
              </h1>
              <p className="max-w-xl text-body-lg text-ink-500">{SITE.role}</p>

              {/* Bio courte : 116 mots, dans la fourchette des 100 à 150 du CDC. */}
              <Stagger className="space-y-4">
                {SITE.bio.map((paragraphe) => (
                  <p key={paragraphe.slice(0, 24)} className="max-w-2xl text-body text-ink-700">
                    {paragraphe}
                  </p>
                ))}
              </Stagger>

              <Reveal delay={0.12}>
                <blockquote className="max-w-xl border-l-2 border-gold-400 pl-6 font-quote italic leading-snug text-heading-sm text-ink-900">
                  {SITE.mission}
                </blockquote>
              </Reveal>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button to="/contact" variant="dark">
                  {l({ fr: 'Travailler avec Prince', en: 'Work with Prince' })}
                </Button>
                {/* Bio et press kit téléchargeables : liens ajoutés quand les fichiers
                    existent. Les annoncer « à fournir » était un texte d'atelier (§ 8.5). */}
              </div>
            </div>

            <Reveal delay={0.15} className="lg:col-span-5">
              <ParallaxImage
                src={portrait.src}
                srcSet={portrait.srcSet}
                sizes="(max-width: 1024px) 100vw, 40vw"
                alt={l({ fr: 'Prince Edja, storyteller et producteur audiovisuel', en: 'Prince Edja, storyteller and audiovisual producer' })}
                ratio="4/5"
                range={4}
                zoomOnHover
                // Premier élément peint de la page : en `lazy`, le plus grand contenu
                // arrivait après le défilement.
                priority
                className="rounded-t-[9rem] rounded-b-xl"
              />
              <p className="label-caps mt-4 text-center text-ink-500">{SITE.localisation}</p>
            </Reveal>
          </div>

          {/* Sommaire : la page réunit le parcours, l'audience, les offres et le
              formulaire. Sans lui, une page aussi longue deviendrait un défilement
              sans repère. */}
          <nav aria-label={l({ fr: 'Sommaire de la page', en: 'Page contents' })} className="mt-16 border-t border-sand-200 pt-8">
            <ul className="flex flex-wrap gap-2">
              {SOMMAIRE.map((entree) => (
                <li key={entree.ancre}>
                  <a
                    href={`#${entree.ancre}`}
                    className="inline-flex min-h-11 items-center rounded-md border border-sand-300 px-4 text-caption font-semibold text-ink-700 transition-colors duration-(--d-fast) hover:bg-sand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-600"
                  >
                    {l(entree.libelle)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Container>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: 'Prince Edja',
              alternateName: 'Edja Kouamey Franck Arnaud',
              jobTitle: [
                'Storyteller',
                'Producteur audiovisuel',
                'Consultant en marketing touristique',
              ],
              email: `mailto:${SITE.email}`,
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Abidjan',
                addressCountry: 'CI',
              },
              sameAs: [SITE.linkedin],
              award: [
                ...MILESTONES.filter((m) => m.periode >= '2024').map((m) => m.titre),
                ...DISTINCTIONS.map((d) => d.titre),
              ],
            }),
          }}
        />
      </Section>

      <Section tone="light" className="scroll-mt-32" id="parcours">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="space-y-8 lg:col-span-5">
              <Eyebrow>{l({ fr: 'Le parcours', en: 'The journey' })}</Eyebrow>
              <Reveal>
                <h2 className="font-display uppercase text-display-lg">
                  {l({ fr: 'Onze ans au service du récit', en: 'Eleven years serving the story' })}
                  <span aria-hidden className="text-clay-500">
                    .
                  </span>
                </h2>
              </Reveal>
            </div>

            <ol className="relative space-y-12 border-l border-sand-200 pl-8 lg:col-span-7">
              {MILESTONES.map((milestone, index) => {
                const isRecent =
                  milestone.periode.startsWith('2025') || milestone.periode.startsWith('2026')
                return (
                  <li key={`${milestone.periode}-${txt(milestone, 'titre', langue)}`} className="relative">
                    <span
                      aria-hidden
                      className={
                        isRecent
                          ? 'absolute -left-[37px] top-1.5 size-2.5 rounded-full bg-leaf-600 ring-4 ring-sand-200'
                          : 'absolute -left-[37px] top-1.5 size-2.5 rounded-full bg-clay-500 ring-4 ring-sand-50'
                      }
                    />
                    <Reveal delay={index * 0.06}>
                      <p className="label-caps text-leaf-600">{milestone.periode}</p>
                      <h3 className="mt-2 font-display uppercase text-heading-sm text-ink-900">
                        {milestone.titre}
                      </h3>
                      <p className="mt-2 max-w-xl text-body text-ink-500">
                        {txt(milestone, 'description', langue)}
                      </p>
                    </Reveal>
                  </li>
                )
              })}
            </ol>
          </div>
        </Container>
      </Section>

      <Section tone="light" className="relative isolate scroll-mt-32 bg-sand-150" id="engagements">
        <Container className="relative space-y-8">
          {/* Le cauri scelle les engagements : mémoire, transmission, image du
              continent. Il se pose à droite du titre, au-dessus des cartes. */}
          <AfricanPattern
            motif="cauri-africain"
            couleur="#A95625"
            opacite={0.07}
            className="-z-10 top-0 right-16 hidden h-24 w-32 lg:block xl:right-20 xl:h-32 xl:w-44"
          />
          <div className="space-y-2">
            <Eyebrow>{l({ fr: 'Ce que je défends', en: 'What I stand for' })}</Eyebrow>
            <h2 className="font-display uppercase text-display-lg">
              Cinq engagements
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
          </div>
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ENGAGEMENTS.map((engagement) => (
              <div
                key={engagement.titre.fr}
                className="rounded-xl border border-sand-200 bg-sand-50 p-6"
              >
                <h3 className="font-display uppercase text-heading-sm text-ink-900">
                  {l(engagement.titre)}
                </h3>
                {engagement.texte && (
                  <p className="mt-2 text-body text-ink-500">{engagement.texte}</p>
                )}
              </div>
            ))}
          </Stagger>
        </Container>
      </Section>

      <Audience />
      <Offres />

      <Section tone="light" className="scroll-mt-32 bg-sand-150" id="collaborer">
        <Container className="space-y-10">
          <div className="space-y-2">
            <Eyebrow>Collaborer</Eyebrow>
            <h2 className="font-display uppercase text-display-lg">
              {l({ fr: 'Parlons de votre projet', en: 'Let’s talk about your project' })}
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
            <p className="max-w-2xl text-body text-ink-500">
              {l({ fr: "Entreprise, pays, type de collaboration, calendrier, budget optionnel et message. L'équipe répond directement.", en: 'Company, country, type of collaboration, timeline, optional budget and message. The team replies directly.' })}
            </p>
          </div>
          <FormulaireB2B />
        </Container>
      </Section>
    </>
  )
}
