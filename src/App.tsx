import { useCompteurVue } from '@/hooks/useCompteurVue'
import { Suspense, lazy, useEffect, useSyncExternalStore } from 'react'
import {
  BrowserRouter,
  StaticRouter,
  Navigate,
  Route,
  Routes,
  matchPath,
  useHref,
  useLocation,
  useOutlet,
} from 'react-router'
import {AnimatePresence, motion} from 'motion/react'
import { DUR, EASE_EXPO, EASE_QUART } from '@/lib/motion'
import HomePage from '@/pages/HomePage'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { LoaderIntro } from '@/components/motion/LoaderIntro'
import { Rideau } from '@/components/motion/Rideau'
import { useRideau } from '@/components/motion/rideau-contexte'
import { CurseurGyeNyame } from '@/components/motion/CurseurGyeNyame'
import { FenetreNewsletter } from '@/components/newsletter/FenetreNewsletter'
import { PAGES_LEGALES } from '@/acces/site'
import { useLangue } from '@/i18n/contexteLangue'
import { useRafraichissement } from '@/api/rafraichissement'
import { FournisseurDemande } from '@/lib/demande'
import { pageALaDemande } from '@/lib/page-a-la-demande'
import { FournisseurPanier } from '@/lib/panier'
import { BoutonDemande } from '@/components/shop/BoutonDemande'
import { useArriveePage, useMemoirePosition } from '@/hooks/useArriveePage'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const AboutPage = pageALaDemande(() => import('@/pages/AboutPage'))
const HistoiresPage = pageALaDemande(() => import('@/pages/HistoiresPage'))
const XplorePage = pageALaDemande(() => import('@/pages/XplorePage'))
const EpisodeDetailPage = pageALaDemande(() => import('@/pages/EpisodeDetailPage'))
const TasteTravelPage = pageALaDemande(() => import('@/pages/TasteTravelPage'))
const ProjetPage = pageALaDemande(() => import('@/pages/ProjetPage'))
const ShopPage = pageALaDemande(() => import('@/pages/ShopPage'))
const ObjetPage = pageALaDemande(() => import('@/pages/ObjetPage'))
const CommandePage = pageALaDemande(() => import('@/pages/CommandePage'))
const SuiviCommandePage = pageALaDemande(() => import('@/pages/SuiviCommandePage'))
const JournalPage = pageALaDemande(() => import('@/pages/JournalPage'))
const ArticlePage = pageALaDemande(() => import('@/pages/ArticlePage'))
const PressPage = pageALaDemande(() => import('@/pages/PressPage'))
const ContactPage = pageALaDemande(() => import('@/pages/ContactPage'))
const DestinationPage = pageALaDemande(() => import('@/pages/DestinationPage'))
const ArchivePage = pageALaDemande(() => import('@/pages/ArchivePage'))
const NewsletterPage = pageALaDemande(() => import('@/pages/NewsletterPage'))
const LegalPage = pageALaDemande(() => import('@/pages/LegalPage'))
const NotFoundPage = pageALaDemande(() => import('@/pages/NotFoundPage'))

/** Le code de la page est demandé dès le clic : il arrive pendant que le rideau monte. */
const PAGES = Object.entries({
  '/a-propos': AboutPage,
  '/histoires': HistoiresPage,
  '/xplore': XplorePage,
  '/xplore/:slug': EpisodeDetailPage,
  '/taste-and-travel': TasteTravelPage,
  '/projets/:slug': ProjetPage,
  '/boutique': ShopPage,
  '/boutique/:objet': ObjetPage,
  '/commande': CommandePage,
  '/commande/:numero': SuiviCommandePage,
  '/journal': JournalPage,
  '/journal/:slug': ArticlePage,
  '/presse': PressPage,
  '/contact': ContactPage,
  '/destinations/:slug': DestinationPage,
  '/archive-afrique': ArchivePage,
  '/:legale': LegalPage,
})
const precharger = (chemin: string) =>
  PAGES.find(([adresse]) => matchPath(adresse, chemin))?.[1].precharger()

/** TEMPORAIRE, en local seulement : voir `ChoixRideau`. */
const ChoixRideau = import.meta.env.PUBLIC_ESSAI_RIDEAU
  ? lazy(() => import('@/components/motion/ChoixRideau'))
  : null
function EssaiRideau() {
  const monte = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  return (
    ChoixRideau &&
    monte && (
      <Suspense>
        <ChoixRideau />
      </Suspense>
    )
  )
}

/** Rendu dans la page : son arrivée est connue quand elle est montée, pas quand l'adresse change. */
function Arrivee({ premiereCle, adresse }: { premiereCle: string; adresse: string }) {
  const { annoncerPage } = useRideau()
  useArriveePage(premiereCle)
  useEffect(() => {
    // Une page qui redirige a déjà changé l'adresse : c'est la suivante qui ouvrira le rideau.
    if (window.location.pathname === adresse) annoncerPage()
  }, [adresse, annoncerPage])
  return null
}

export function AnimatedOutlet() {
  // La page figée dans son élément : avec `{page}`, la sortante affichait déjà la suivante,
  // montée deux fois, et une saisie rapide était perdue au second montage.
  const page = useOutlet()
  const location = useLocation()
  const reducedMotion = useReducedMotion()
  const { couvert } = useRideau()
  const adresse = useHref(location.pathname)
  const premiereCle = useMemoirePosition()
  useCompteurVue()

  return (
    <AnimatePresence mode="wait">
      <motion.main
        id="contenu"
        key={location.pathname}
        /* Derrière le rideau, la page change d'un coup ; ailleurs, le fondu reste. */
        initial={reducedMotion || couvert ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={
          reducedMotion
            ? undefined
            : {
                opacity: 0,
                y: -16,
                transition: {
                  duration: couvert ? 0 : 0.28,
                  ease: EASE_QUART,
                },
              }
        }
        transition={{
          duration: DUR.base,
          ease: EASE_EXPO,
        }}
      >
        {page}
        <Arrivee premiereCle={premiereCle} adresse={adresse} />
      </motion.main>
    </AnimatePresence>
  )
}

function SiteLayout() {
  const { t, langue } = useLangue()
  useRafraichissement(langue)

  return (
    <FournisseurPanier>
      <Rideau precharger={precharger}>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-full focus:bg-clay-500 focus:px-5 focus:py-3 focus:text-caption focus:font-semibold focus:text-cream-100"
        >
          {t('a11y.allerContenu')}
        </a>

      <ScrollToTop />

      <LoaderIntro />

      {/* Curseur monté ici et non à la racine : il ne doit pas toucher aux surfaces
          d'administration, qui vivent dans une application séparée. */}
      <CurseurGyeNyame />

      <Header />

      <FournisseurDemande>
        <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
          <AnimatedOutlet />
        </Suspense>

        <BoutonDemande />
      </FournisseurDemande>

      <Footer />

      {/* Fenêtre d'inscription à la lettre du Griot : déclenchée une fois (~20 s
          sur les pages de contenu), fermable, jamais avec une autre fenêtre. */}
        <FenetreNewsletter />

        {ChoixRideau && <EssaiRideau />}
      </Rideau>
    </FournisseurPanier>
  )
}

function ArbreRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />

        <Route path="/a-propos" element={<AboutPage />} />

        {/* Ancienne page Influence : son contenu vit dans À propos. La route
              redirige au lieu de disparaître. */}
        <Route path="/a-propos/influence" element={<Navigate to="/a-propos#audience" replace />} />

        <Route path="/histoires" element={<HistoiresPage />} />

        <Route path="/xplore" element={<XplorePage />} />

        <Route path="/xplore/:slug" element={<EpisodeDetailPage />} />

        <Route path="/taste-and-travel" element={<TasteTravelPage />} />

        {/* Une page publique par projet (contrat 1.15.0 § 32.5), rendue selon son template. */}
        <Route path="/projets/:slug" element={<ProjetPage />} />

        <Route path="/boutique" element={<ShopPage />} />

        <Route path="/boutique/:objet" element={<ObjetPage />} />

        <Route path="/commande" element={<CommandePage />} />

        <Route path="/commande/:numero" element={<SuiviCommandePage />} />

        <Route path="/journal" element={<JournalPage />} />

        <Route path="/journal/:slug" element={<ArticlePage />} />

        <Route path="/presse" element={<PressPage />} />

        {/* L'ancienne page « Travailler avec Prince » : son contenu vit désormais
              dans Contact (univers, motifs, délai de réponse). La route redirige
              au lieu de disparaître — les CTA du header, du footer, du héros et
              des épisodes gardent une cible vivante. */}
        <Route path="/travailler-ensemble" element={<Navigate to="/contact" replace />} />

        <Route path="/contact" element={<ContactPage />} />

        {PAGES_LEGALES.map((page) => (
          <Route key={page.chemin} path={page.chemin} element={<LegalPage />} />
        ))}
        <Route path="/destinations/:slug" element={<DestinationPage />} />
        <Route path="/archive-afrique" element={<ArchivePage />} />
        <Route path="/newsletter/confirmation" element={<NewsletterPage vue="confirmation" />} />
        <Route
          path="/newsletter/desinscription"
          element={<NewsletterPage vue="desinscription" />}
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default function App({ routeurStatique }: { routeurStatique?: string } = {}) {
  return routeurStatique === undefined ? (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ArbreRoutes />
    </BrowserRouter>
  ) : (
    // Prérendu : location absolue (base comprise) et même préfixe que le client — les liens
    // doivent rendre exactement la même adresse, sinon hydratation en erreur #418.
    <StaticRouter basename={import.meta.env.BASE_URL} location={routeurStatique}>
      <ArbreRoutes />
    </StaticRouter>
  )
}
