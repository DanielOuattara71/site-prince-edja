import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@/styles/globals.css'
import App from '@/App'
import { FournisseurLangue } from '@/i18n/FournisseurLangue'
import { Donnees } from '@/api/Donnees'
import { lireInstantane } from '@/api/rafraichissement'
import { appliquerInstantane, instantaneCourant, SOURCE_API } from '@/acces/source'

// `basename` attend le slash final ; une URL sans lui ferait rendre un routeur vide
// (GitHub Pages redirige, ceinture de sécurité côté client pour les autres cas).
const base = import.meta.env.BASE_URL
try {
  if (window.location.pathname === base.replace(/\/+$/, '')) {
    window.history.replaceState(null, '', `${base}${window.location.search}${window.location.hash}`)
  }
} catch {
  /* ignore */
}

const racine = document.getElementById('root')!
const app = (
  <StrictMode>
    <FournisseurLangue>
      <Donnees rendu={() => <App />} />
    </FournisseurLangue>
  </StrictMode>
)
// Page rendue par le serveur : on hydrate. Coquille (panier, suivi, lettre) : création classique.
if (racine.hasChildNodes()) {
  hydrateRoot(racine, app)
} else {
  // Serveur de développement en mode API : la page n'apporte pas ses données, on les lit d'abord.
  if (SOURCE_API && !instantaneCourant()) appliquerInstantane(await lireInstantane('fr'))
  createRoot(racine).render(app)
}
