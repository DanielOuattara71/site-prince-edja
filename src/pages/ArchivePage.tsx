import { libelleFiabilite } from '@/lib/fiabilite'
import { ARCHIVE, PROJETS, type EntreeArchive } from '@/acces/projets'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { TuileArchive } from '@/components/sections/archive/TuileArchive'
import { useSeo } from '@/hooks/useSeo'
import { useLangue } from '@/i18n/contexteLangue'
import { Section } from '@/components/layout/Section'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Reveal } from '@/components/motion/Reveal'
import { Stagger } from '@/components/motion/Stagger'
import { Button } from '@/components/ui/Button'

export default function ArchivePage() {
  const projet = PROJETS.find((p) => p.slug === 'archive-dafrique')
  const couverture = projet?.bandeau || projet?.image
  // Une entrée sans texte ni source est seulement annoncée : rien n'est inventé à sa place.
  const estVide = (e: EntreeArchive) => e.texte.trim() === '' && e.sources.length === 0
  const documentees = ARCHIVE.filter((e) => !estVide(e))
  const annoncees = ARCHIVE.filter(estVide)
  const { l } = useLangue()

  useSeo({
    title: l({
      fr: 'Archive d’Afrique · Projets & Histoires · Prince Edja',
      en: 'Archive of Africa · Projects & Stories · Prince Edja',
    }),
    description: l({
      fr: 'Bibliothèque de mémoires : personnages, événements, traditions, objets, lieux, photographies et récits oraux.',
      en: 'A library of memories: people, events, traditions, objects, places, photographs and oral accounts.',
    }),
  })

  return (
    <>
      {/* Couverture : le titre en très grand et le cauri, sceau de la mémoire. Une image posée sur
          le projet dans l'admin prend toute la place derrière. */}
      <Section
        tone="dark"
        container={false}
        padded={false}
        className="marge-large flex min-h-svh flex-col justify-end overflow-hidden bg-forest-950 pt-32 pb-12 lg:pb-16"
      >
        {couverture ? (
          <div aria-hidden className="absolute inset-0 -z-10">
            <ParallaxImage src={couverture} alt="" range={6} priority className="h-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-night-900/95 via-night-900/55 to-night-900/45" />
          </div>
        ) : (
          <AfricanPattern
            motif="cauri-africain"
            couleur="var(--color-gold-400)"
            opacite={0.16}
            className="-right-[22vw] top-24 -z-10 w-[110vw] lg:-right-[8vw] lg:top-20 lg:w-[62vw]"
          />
        )}
        <Eyebrow tone="dark" className="mb-3">
          {l({ fr: 'Archive d’Afrique', en: 'Archive of Africa' })}
        </Eyebrow>
        <TitrePlein
          texte={l({
            fr: 'Ce\u00a0que\u00a0nous\u00a0ne racontons\u00a0pas disparaît',
            en: 'What\u00a0we\u00a0do not\u00a0tell disappears',
          })}
          point
          className="text-cream-100 [--corps-max:17svh]"
        />
        <p className="mt-6 max-w-2xl text-body-lg text-cream-100/85 lg:self-end">
          {l({
            fr: 'Personnages, événements, traditions, objets, lieux, photographies et récits oraux. Chaque entrée cite ses sources et distingue l’histoire documentée, la mémoire orale et l’interprétation.',
            en: 'People, events, traditions, objects, places, photographs and oral accounts. Each entry cites its sources and distinguishes documented history, oral memory and interpretation.',
          })}
        </p>
      </Section>

      <Section tone="light" container={false} className="marge-large">
        <h2 className="font-display uppercase text-display-lg">
          {l({ fr: 'La bibliothèque', en: 'The library' })}
          <span aria-hidden className="text-clay-500">
            .
          </span>
        </h2>

        {documentees.length > 0 ? (
          <Stagger className="mt-12 grid gap-5 lg:grid-cols-2">
            {documentees.map((entree) => {
              return (
                <Reveal key={entree.slug}>
                  <article className="flex h-full flex-col gap-4 rounded-xl border border-sand-200 bg-sand-50 p-6 lg:p-8">
                    <div className="space-y-2">
                      <p className="label-caps text-ink-500">{entree.categorie}</p>
                      <h3 className="font-display uppercase text-heading-sm text-ink-900">
                        {entree.titre}
                      </h3>
                      {entree.epoque ? (
                        <p className="text-caption text-ink-500">{entree.epoque}</p>
                      ) : null}
                      {entree.fiabilite ? (
                        <p className="label-caps inline-flex rounded-full bg-sand-200/70 px-3 py-1 text-ink-700">
                          {l(libelleFiabilite(entree.fiabilite))}
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-3 border-t border-sand-200 pt-3">
                      {entree.texte.trim() ? (
                        <p className="text-body text-ink-700">{entree.texte}</p>
                      ) : null}
                      {entree.sources.length > 0 ? (
                        <div className="space-y-1">
                          <p className="label-caps text-ink-500">
                            {l({ fr: 'Sources', en: 'Sources' })}
                          </p>
                          <ul className="list-disc space-y-1 pl-5 text-caption text-ink-700">
                            {entree.sources.map((source) => (
                              <li key={source}>{source}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </Stagger>
        ) : null}

        {/* Mosaïque des entrées annoncées. Les filtres reviendront avec des entrées à filtrer. */}
        {annoncees.length > 0 ? (
          <Reveal className="mt-12" y={24}>
            <ul className="grid grid-flow-dense grid-cols-2 gap-1.5 lg:grid-cols-4 lg:gap-2">
              {annoncees.map((entree, rang) => (
                <TuileArchive key={entree.slug} entree={entree} rang={rang} />
              ))}
            </ul>
          </Reveal>
        ) : null}

        <div className="mt-16 rounded-xl border border-sand-200 bg-sand-100 p-8">
          <h2 className="font-display uppercase text-heading-md">
            {l({ fr: 'Rigueur éditoriale', en: 'Editorial rigour' })}
          </h2>
          <p className="mt-3 max-w-2xl text-body text-ink-700">
            {l({
              fr: 'Trois niveaux sont distingués sur chaque entrée : l’histoire documentée (sources citées), la mémoire orale (récits recueillis) et l’interprétation (lecture de la maison). Une entrée sans source n’est pas publiée.',
              en: 'Three levels are distinguished on each entry: documented history (cited sources), oral memory (collected accounts) and interpretation (the house’s reading). An entry without sources is not published.',
            })}
          </p>
          <div className="mt-6">
            <Button to="/contact" variant="dark">
              {l({ fr: 'Proposer une entrée ou une source', en: 'Submit an entry or a source' })}
            </Button>
          </div>
        </div>
      </Section>
    </>
  )
}
