import { useLangue } from '@/i18n/contexteLangue'
import { compter, majuscule } from '@/lib/compter'
import { CITATION_PRESSE } from '@/acces/preuves'
import { EPISODES_XPLORE } from '@/acces/projets'
import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Button } from '@/components/ui/Button'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { LazyImage } from '@/components/media/LazyImage'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { img, srcsetContenu } from '@/lib/images'

/**
 * Citation encadrée, avec visuel carré.
 *
 * La citation existe déjà et est **sourcée** (`CITATION_PRESSE`, TV5MONDE 2024) : on ne
 * l'invente pas, on la met en scène. Le cadre carré est la forme de la référence : un
 * portrait plutôt qu'une bannière, pour que la parole soit le sujet.
 */
export function CitationEncadree() {
  const { l } = useLangue()
  return (
    <Section tone="light" className="relative isolate overflow-hidden bg-sand-100">
      {/* Le motif symétrique reste au-dessus du portrait, dans la marge haute :
          il donne une texture au silence de la citation sans passer derrière le
          visage. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <AfricanPattern
          motif="symetrique-04"
          opacite={0.04}
          className="-right-20 -top-10 hidden h-72 w-72 lg:block"
        />
      </div>

      <Container>
        <figure className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <div className="space-y-6">
            <Eyebrow>Ce qu'on en dit</Eyebrow>
            <blockquote className="font-quote text-heading-sm italic leading-snug text-ink-900 sm:text-heading-md">
              {CITATION_PRESSE.texte}
            </blockquote>
            <figcaption className="flex flex-wrap items-center gap-4 border-t border-sand-300 pt-5">
              {CITATION_PRESSE.avatar ? (<LazyImage
                src={CITATION_PRESSE.avatar}
                alt=""
                ratio="1/1"
                className="size-12 shrink-0 rounded-full"
              />) : null}
              <span className="label-caps text-ink-500">
                {CITATION_PRESSE.source}
                <span aria-hidden className="mx-2 text-gold-400">
                  ·
                </span>
                {CITATION_PRESSE.date}
              </span>
            </figcaption>
          </div>

          {/* Emplacement du portrait d'atelier. La photo n'existe pas encore : le bloc
              garde sa taille et sa forme, pour que la mise en page ne saute pas. */}
          <div className="overflow-hidden rounded-xl bg-sand-200">
            <LazyImage
              src={img(`images/a-propos/portrait-edja.jpg`)}
              srcSet={srcsetContenu(img(`images/a-propos/portrait-edja.jpg`))}
              alt={l({
                fr: 'Prince Edja, lunettes et bijoux or',
                en: 'Prince Edja, glasses and gold jewellery',
              })}
              ratio="1/1"
            />
          </div>
        </figure>
      </Container>
    </Section>
  )
}

/**
 * Bande parallaxe pleine largeur.
 *
 * Une respiration entre deux blocs denses. Elle ne porte aucune information : c'est ce
 * qui lui permet d'exister sans photo de produit, la campagne du site suffit.
 */
export function BandeParallaxe() {
  // 26svh et non 38 : c'est une respiration entre deux blocs denses, pas une
  // troisième section. Une page de onze écrans n'a pas besoin de cent vicaires.
  return (
    <div className="relative h-[26svh] overflow-hidden">
      <ParallaxImage
        src={img(`images/a-propos/portrait-edja.jpg`)}
        srcSet={srcsetContenu(img(`images/a-propos/portrait-edja.jpg`))}
        alt=""
        priority={false}
        range={6}
        className="absolute inset-0 h-[125%] w-full"
      />
      <div aria-hidden className="overlay-cinema absolute inset-0" />
    </div>
  )
}

/**
 * Aiguillage vers un autre univers, en pied de page.
 *
 * Le motif vient de Realevate : image pleine largeur en parallaxe, voile, puis un petit
 * label, un grand titre et une description. Il fait circuler vers la série X'PLORE :
 * la boutique n'est pas une impasse.
 *
 * Les voiles sont les **neutres** nuit (`overlay-cinema`, `overlay-hero-scrim`), pas
 * leurs pendants forêt : la demande de la maison est un bloc sans fond vert — le
 * vert de marque reste au hero et aux surfaces forest, la photo ici parle seule.
 */
export function BlocSuivant() {
  const { l } = useLangue()
  // Le dernier film qui a sa photo : ce bloc ne vit que par son image.
  const film = EPISODES_XPLORE.find((episode) => episode.image)
  const n = EPISODES_XPLORE.length

  return (
    <section className="relative overflow-hidden bg-night-900 text-cream-100">
      <div className="relative h-[52svh]">
        {film ? (
          <ParallaxImage
            src={film.image}
            alt=""
            range={7}
            className="absolute inset-0 h-[125%] w-full"
          />
        ) : null}
        <div aria-hidden className="overlay-cinema absolute inset-0" />
        <div aria-hidden className="overlay-hero-scrim absolute inset-0" />

        <Container className="relative flex h-full flex-col justify-end pb-10 lg:pb-14">
          <div className="space-y-4">
            <p className="label-caps text-gold-400">
              {l({ fr: 'Suivant · La série', en: 'Next · The series' })}
            </p>
            <h2 className="max-w-2xl font-display uppercase text-display-lg">
              X'PLORE
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
            <p className="max-w-xl text-body-lg text-cream-100/75">
              {l({
                fr: `${majuscule(compter(n, 'fr', 'une route', 'routes'))}, ${compter(n, 'fr', 'une histoire', 'histoires')}, une Côte d'Ivoire filmée à hauteur d'homme. Les objets d’Edja Shop viennent de ces mêmes territoires.`,
                en: `${majuscule(compter(n, 'en', 'one road', 'roads'))}, ${compter(n, 'en', 'one story', 'stories')}, a Côte d’Ivoire filmed at eye level. The pieces in Edja Shop come from these same lands.`,
              })}
            </p>
            <div className="pt-2">
              {/* `to` et pas `href` : un lien interne rechargé ferait repartir la SPA
                  de zéro, perdant le défilement et l'état. */}
              <Button to="/xplore" variant="ghost-light" magnetic={false}>
                {l({ fr: 'Découvrir la série', en: 'Discover the series' })}
              </Button>
            </div>
          </div>
        </Container>
      </div>
    </section>
  )
}
