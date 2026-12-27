import { useLangue } from '@/i18n/contexteLangue'
import { PROJETS, TRAVEL_CITIES, TRAVEL_PARTNERS, TRAVEL_PROGRAMME } from '@/acces/projets'
import { photoOuRepli } from '@/acces/photos'
import { photoDuLieu } from '@/acces/photos-provisoires'
import { SITE } from '@/acces/site'
import { useSeo } from '@/hooks/useSeo'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { Acte } from '@/components/sections/taste/Acte'
import { EcranCinema } from '@/components/sections/taste/EcranCinema'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Button } from '@/components/ui/Button'
import { img } from '@/lib/images'

/**
 * La page est une projection : l'écran s'ouvre, une ville par acte, puis le générique.
 * Affiche, villes, photos et ordre des actes viennent de l'admin.
 */
export default function TasteTravelPage() {
  const { l } = useLangue()
  const projet = PROJETS.find((p) => p.slug === 'taste-and-travel')
  const affiche = photoDuLieu(projet?.bandeau || projet?.image)
  const ecran = affiche
    ? { src: affiche, alt: 'Taste & Travel' }
    : {
        ...photoOuRepli('apropos.portrait', img(`images/a-propos/portrait-edja.jpg`)),
        alt: 'Prince Edja',
      }
  useSeo({
    title: 'Taste & Travel · Prince Edja',
    description: l({
      fr: 'Trois capitales, trois tables, une Afrique qui se découvre par le goût : Abidjan, Dakar, Conakry. Avec Noom Hotels et Air Côte d’Ivoire.',
      en: 'Three capitals, three tables, an Africa discovered through taste: Abidjan, Dakar, Conakry. With Noom Hotels and Air Côte d’Ivoire.',
    }),
  })

  return (
    <>
      <EcranCinema {...ecran} portrait={!affiche}>
        <p className="label-caps">Film · Gastronomie · Afrique</p>
        <TitrePlein
          texte={'Taste\u00a0& Travel'}
          uneLigne="ordinateur"
          trait={false}
          className="text-cream-100"
        />
      </EcranCinema>

      <Section container={false} className="marge-large">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-5">
          <Reveal delay={0.1} className="lg:col-span-7">
            <blockquote className="font-quote italic text-balance text-heading-md lg:text-display-lg">
              {l({
                fr: '« Le voyage commence à table. »',
                en: '“The journey starts at the table.”',
              })}
            </blockquote>
          </Reveal>
          <Reveal delay={0.18} className="self-end lg:col-span-5 lg:col-start-8">
            <p className="text-body-lg text-ink-700">
              {l({
                fr: 'Un programme de voyage et de gastronomie porté par Prince Edja : hospitalité, cuisine, culture urbaine et rencontres humaines entre Abidjan, Dakar et Conakry. Une narration premium pour montrer comment les saveurs deviennent une porte d’entrée vers les peuples et les territoires.',
                en: 'A travel and food programme led by Prince Edja: hospitality, cuisine, urban culture and human encounters between Abidjan, Dakar and Conakry. A premium narrative showing how flavours become a gateway to peoples and places.',
              })}
            </p>
          </Reveal>
        </div>
      </Section>

      {TRAVEL_CITIES.map((ville, rang) => (
        <Acte key={ville.nom} ville={ville} rang={rang} />
      ))}

      {/* Le générique de fin. */}
      <Section className="text-center">
        <div className="flex flex-col items-center gap-14 lg:gap-20">
          <div>
            <p className="label-caps text-ink-500">
              {l({ fr: 'L’intention', en: 'The intention' })}
            </p>
            <Reveal>
              <h2 className="mt-4 font-display uppercase text-display-lg">
                {['Voir', 'Goûter', 'Comprendre'].map((mot) => (
                  <span key={mot} className="block">
                    {mot}
                    <span className="text-clay-500">.</span>{' '}
                  </span>
                ))}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <p className="max-w-2xl text-body-lg text-ink-700">
              {l({
                fr: 'Un film conçu pour voyager sur les écrans, dans les festivals, au sein des hôtels et auprès de tous ceux qui veulent découvrir une Afrique contemporaine et désirable.',
                en: 'A film made to travel on screens, in festivals, in hotels and to everyone who wants to discover a contemporary, desirable Africa.',
              })}
            </p>
          </Reveal>
          <ul className="font-display uppercase text-heading-md">
            {TRAVEL_PROGRAMME.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div>
            <p className="label-caps text-ink-500">{l({ fr: 'Avec', en: 'With' })}</p>
            <ul className="mt-3 font-display uppercase text-heading-md">
              {TRAVEL_PARTNERS.map((partenaire) => (
                <li key={partenaire}>{partenaire}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="dark" container={false} className="marge-large bg-forest-900">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-4xl space-y-4">
            <p className="label-caps text-gold-400">Diffusion & partenariats</p>
            <h2 className="font-display uppercase text-balance text-display-lg">
              Projeter Taste & Travel
              <span aria-hidden className="text-clay-500">
                .
              </span>
            </h2>
            <p className="max-w-xl text-body-lg text-cream-100/80">
              {l({
                fr: 'Festivals, hôtels, institutions : invitez le film sur votre écran ou associez votre marque à la prochaine saison.',
                en: 'Festivals, hotels, institutions: bring the film to your screen or link your brand to the next season.',
              })}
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
      </Section>
    </>
  )
}
