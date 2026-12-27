import { useLangue } from '@/i18n/contexteLangue'
import { useSeo } from '@/hooks/useSeo'
import { SITE } from '@/acces/site'
import { Hero } from '@/components/sections/home/Hero'
import { Preuves } from '@/components/sections/home/Preuves'
import { MentionsDistinctions } from '@/components/sections/home/MentionsDistinctions'
import { ALaUne } from '@/components/sections/home/ALaUne'
import { Collaborations } from '@/components/sections/home/Collaborations'
import { IntroBio } from '@/components/sections/home/IntroBio'
import { FilmsList } from '@/components/sections/home/FilmsList'
import { UniversStack } from '@/components/sections/home/UniversStack'
import { ManifesteHorizontal } from '@/components/sections/home/ManifesteHorizontal'
import { PressMarquee } from '@/components/sections/home/PressMarquee'
import { JournalTeaser } from '@/components/sections/home/JournalTeaser'
import { NameBanner } from '@/components/sections/home/NameBanner'
import { FeaturedGallery } from '@/components/sections/home/FeaturedGallery'
import { MascotteSection } from '@/components/sections/home/MascotteSection'

export default function HomePage() {
  const { l } = useLangue()
  useSeo({
    title: `${SITE.name} · Raconter · Transmettre · Voyager`,
    description:
      l({ fr: 'Documentaires X’PLORE Côte d’Ivoire, Taste & Travel, circuits OHENE Tour et Edja Shop par Prince Edja, griot 2.0 basé à Abidjan.', en: 'X’PLORE Côte d’Ivoire documentaries, Taste & Travel, OHENE Tour trips and Edja Shop by Prince Edja, griot 2.0 based in Abidjan.' }),
  })

  return (
    <>
      <Hero />
      <Preuves />
      <MentionsDistinctions />
      <NameBanner />
      <IntroBio />
      <FeaturedGallery />
      <MascotteSection />
      <ALaUne />
      <FilmsList />
      <UniversStack />
      <ManifesteHorizontal />
      <PressMarquee />
      <JournalTeaser />
      <Collaborations />
    </>
  )
}
