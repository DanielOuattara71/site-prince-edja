import { useLangue } from '@/i18n/contexteLangue'
import { TRAVEL_PARTNERS, TRAVEL_PROGRAMME } from '@/acces/projets'
import { PROJETS, TRAVEL_CITIES } from '@/acces/projets'
import { SITE } from '@/acces/site'
import { useSeo } from '@/hooks/useSeo'
import { Section } from '@/components/layout/Section'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/motion/Reveal'
import { Stagger } from '@/components/motion/Stagger'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Tag } from '@/components/ui/Tag'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Button } from '@/components/ui/Button'
import { CityCard } from '@/components/cards/CityCard'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'
import { couvertureProjet } from '@/lib/visuels'


export default function TasteTravelPage() {
  const { l } = useLangue()
  const PROJET_TASTE = PROJETS.find((projet) => projet.slug === 'taste-and-travel')
  useSeo({
    title: 'Taste & Travel · Prince Edja',
    description:
      l({ fr: 'Trois capitales, trois tables, une Afrique qui se découvre par le goût : Abidjan, Dakar, Conakry. Avec Noom Hotels et Air Côte d’Ivoire.', en: 'Three capitals, three tables, an Africa discovered through taste: Abidjan, Dakar, Conakry. With Noom Hotels and Air Côte d’Ivoire.' }),
  })

  return (
    <>
      <Section
        tone="dark"
        container={false}
        padded={false}
        className="relative isolate overflow-hidden pt-32 pb-20 lg:pt-44 lg:pb-28"
      >
        {/* L'arche en crème évoque une porte de voyage, dans l'espace libre à droite
            du titre. Le bandeau photo, plus bas, n'est pas concerné. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <AfricanPattern
            motif="linear-01"
            couleur="var(--color-cream-100)"
            opacite={0.045}
            className="-right-16 top-24 hidden h-72 w-72 lg:block"
          />
        </div>

        <Container>
          <div className="max-w-3xl space-y-6">
            <Eyebrow tone="dark">Film · Gastronomie · Afrique</Eyebrow>
            <h1 className="font-display uppercase text-display-lg">Taste & Travel</h1>
            <Reveal delay={0.1}>
              <blockquote className="border-l-2 border-gold-400 pl-6 font-quote italic leading-snug text-heading-sm text-cream-100 sm:text-heading-md">
                {l({ fr: '« Le voyage commence à table. »', en: '“The journey starts at the table.”' })}
              </blockquote>
            </Reveal>
            <Reveal delay={0.18}>
              <p className="max-w-2xl text-body-lg text-cream-100/70">
                {l({ fr: 'Un programme de voyage et de gastronomie porté par Prince Edja : hospitalité, cuisine, culture urbaine et rencontres humaines entre Abidjan, Dakar et Conakry. Une narration premium pour montrer comment les saveurs deviennent une porte d’entrée vers les peuples et les territoires.', en: 'A travel and food programme led by Prince Edja: hospitality, cuisine, urban culture and human encounters between Abidjan, Dakar and Conakry. A premium narrative showing how flavours become a gateway to peoples and places.' })}
              </p>
            </Reveal>
          </div>
        </Container>

        <div className="relative">
          <ParallaxImage
            src={couvertureProjet(PROJET_TASTE)}
            alt={PROJET_TASTE?.titre ?? 'Taste & Travel'}
            range={8}
            priority
            className="h-[70svh] lg:h-svh"
          />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-night-900/90 to-transparent" />
          <div className="absolute bottom-5 left-5 z-10 flex flex-wrap items-center gap-3 lg:left-10 lg:bottom-8">
            <span className="label-caps text-gold-400">{l({ fr: 'Avec', en: 'With' })}</span>
            {TRAVEL_PARTNERS.map((partner) => (
              <span
                key={partner}
                className="rounded-full bg-night-900/85 px-4 py-2 text-caption font-semibold text-cream-100 backdrop-blur-sm"
              >
                {partner}
              </span>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="dark">
        <Container>
          <Stagger className="grid gap-12 sm:grid-cols-3 sm:gap-8">
            {TRAVEL_CITIES.map((city, index) => (
              <CityCard key={city.nom} city={city} index={index} niveau={2} />
            ))}
          </Stagger>

          <div className="mt-24 grid gap-8 border-t border-cream-100/25 pt-16 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <Eyebrow tone="dark">{l({ fr: 'L’intention', en: 'The intention' })}</Eyebrow>
              <div className="mt-6 space-y-1">
                {['Voir', 'Goûter', 'Comprendre'].map((word, index) => (
                  <Reveal key={word} delay={index * 0.1}>
                    <p className="font-display uppercase text-display-lg">
                      {word}
                      <span aria-hidden className={index === 2 ? 'text-clay-500' : 'text-gold-400'}>
                        .
                      </span>
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={0.15} className="self-end lg:col-span-7">
              <div className="space-y-7">
                <p className="max-w-xl text-body-lg text-cream-100/70">
                  {l({ fr: 'Un film conçu pour voyager sur les écrans, dans les festivals, au sein des hôtels et auprès de tous ceux qui veulent découvrir une Afrique contemporaine et désirable.', en: 'A film made to travel on screens, in festivals, in hotels and to everyone who wants to discover a contemporary, desirable Africa.' })}
                </p>
                <div className="flex flex-wrap gap-3">
                  {TRAVEL_PROGRAMME.map((item) => (
                    <Tag key={item} tone="dark">
                      {item}
                    </Tag>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-24">
            <div className="grain flex flex-col items-start justify-between gap-8 rounded-xl bg-night-800 p-10 text-cream-100 lg:flex-row lg:items-center lg:p-12">
              <div className="max-w-xl space-y-3">
                <p className="label-caps text-gold-400">Diffusion & partenariats</p>
                <h2 className="font-display uppercase text-heading-md">
                  Projeter Taste & Travel
                  <span aria-hidden className="text-clay-500">
                    .
                  </span>
                </h2>
                <p className="text-body text-cream-100/70">
                  {l({ fr: 'Festivals, hôtels, institutions : invitez le film sur votre écran ou associez votre marque à la prochaine saison.', en: 'Festivals, hotels, institutions: bring the film to your screen or link your brand to the next season.' })}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Button
                  href={`mailto:${SITE.email}?subject=Projection%20Taste%20%26%20Travel`}
                  variant="primary"
                >
                  {l({ fr: 'Projeter le film', en: 'Screen the film' })}
                </Button>
                <ArrowLink to="/presse" tone="light">
                  {l({ fr: 'Vu dans la presse', en: 'Seen in the press' })}
                </ArrowLink>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  )
}
