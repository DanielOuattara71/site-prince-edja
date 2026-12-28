import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowUpRight, Minus, Plus } from 'lucide-react'
import type * as L from 'leaflet'
import { EPISODES, type Destination } from '@/acces/projets'
import { coordonneeValide, tracerParcours } from '@/lib/routage'
import { nomCourt, placerEtiquettes, REPERE, REPERE_MOBILE } from '@/lib/etiquettes-carte'
import { CADRE_CARTE, COTE_DIVOIRE, BORNES_PAYS } from '@/lib/geo'
import { txt } from '@/lib/texteLangue'
import { useLangue } from '@/i18n/contexteLangue'
import { LazyImage } from '@/components/media/LazyImage'
import { FondMotif } from '@/components/motifs/FondMotif'
import { cn } from '@/lib/cn'

type EtatCarte = 'chargement' | 'prete' | 'repli'

/** Ce que la carte peut montrer : le pays et une marge, pour ne jamais perdre les étapes. */
const LIMITE_VUE: L.LatLngBoundsExpression = [
  [CADRE_CARTE.sud, CADRE_CARTE.ouest],
  [CADRE_CARTE.nord, CADRE_CARTE.est],
]
/** Le cadrage de départ : le pays entier. */
const CADRE_PAYS: L.LatLngBoundsExpression = [
  [BORNES_PAYS.sud, BORNES_PAYS.ouest],
  [BORNES_PAYS.nord, BORNES_PAYS.est],
]

/*
  Couleurs en hex, pas en `var(--color-*)` : Leaflet les écrit dans des attributs SVG, où une
  variable CSS ne se résout pas. À garder synchrones avec `globals.css`.
*/
const OR = '#d9a441' // gold-400
const FORET = '#0f1f14' // forest-950
const SABLE = '#d6c8b0' // sand-300

/** Lignes d'eau des cartes anciennes, de la plus large à la plus proche de la côte. */
const LIGNES_D_EAU = [
  { weight: 58, opacity: 0.16 },
  { weight: 34, opacity: 0.22 },
  { weight: 14, opacity: 0.4 },
]

/** Repère d'une étape. Construit en DOM : un nom saisi dans l'admin n'est jamais lu comme du HTML. */
function repereEtape(numero: string, nom: string): HTMLElement {
  const corps = document.createElement('span')
  corps.className = 'marqueur-etape__corps'
  const pastille = document.createElement('span')
  pastille.className = 'marqueur-etape__pastille tnum'
  pastille.textContent = numero
  const etiquette = document.createElement('span')
  etiquette.className = 'marqueur-etape__nom'
  etiquette.textContent = nom
  corps.append(pastille, ' ', etiquette)
  return corps
}

/**
 * Carte du parcours d'une saison : le pays, la route, et la fiche de l'étape choisie.
 *
 * Leaflet est piloté à la main et chargé dans le navigateur seulement (son module lit `window`).
 * La molette ne zoome pas, et au doigt la carte ne se déplace qu'une fois agrandie : une carte qui
 * capte le défilement enferme le visiteur. La liste des étapes porte la même information en liens
 * ordinaires : la carte n'est jamais le seul chemin.
 */
export function CarteParcours({
  etapes,
  className,
}: {
  etapes: Destination[]
  className?: string
}) {
  const { l, langue } = useLangue()
  const navigate = useNavigate()
  const cadre = useRef<HTMLDivElement>(null)
  const reperes = useRef(new Map<string, L.Marker>())
  const zoomer = useRef<(sens: 1 | -1, vers: Destination) => void>(null)
  const [etat, setEtat] = useState<EtatCarte>('chargement')
  const [vue, setVue] = useState(false)
  const [proche, setProche] = useState(false)

  // Mémoïsé : un nouveau tableau à chaque rendu relancerait la carte en boucle.
  const ordre = useMemo(
    () =>
      etapes.filter(coordonneeValide).map((etape, index) => ({
        etape,
        // Le numéro est celui du film, comme dans l'album ; sans film, l'étape prend son rang.
        numero: etape.numero ?? String(index + 1).padStart(2, '0'),
        film: EPISODES.find((episode) => episode.slug === etape.episodeSlug),
      })),
    [etapes],
  )
  const [choix, setChoix] = useState<string | null>(null)
  // À l'ouverture : la première étape qui a sa photo.
  const active =
    ordre.find(({ etape }) => etape.slug === choix) ??
    ordre.find(({ film }) => film?.image) ??
    ordre[0]

  // Un seul effet crée et détruit tout : sous `StrictMode`, une destruction à part laissait une
  // carte déjà retirée au second montage.
  useEffect(() => {
    const conteneur = cadre.current
    const carnet = reperes.current
    if (!conteneur || ordre.length === 0) return

    let annule = false
    let carte: L.Map | null = null

    const demarer = async () => {
      const L = await import('leaflet')
      if (annule) return

      const map = L.map(conteneur, {
        scrollWheelZoom: false,
        zoomControl: false,
        maxBounds: LIMITE_VUE,
        // À 1, Leaflet dézoomait pour montrer toute la limite : le pays n'occupait plus que la moitié.
        maxBoundsViscosity: 0,
        minZoom: 5.5,
        maxZoom: 12,
        // Zoom continu : par pas entiers, le cadrage laissait le pays trop petit.
        zoomSnap: 0,
        zoomDelta: 0.5,
      })
      carte = map
      // Avant tout ajout : sans vue, Leaflet attend pour créer les repères et leur élément.
      map.fitBounds(CADRE_PAYS, { animate: false })
      L.control.scale({ imperial: false, position: 'bottomleft', maxWidth: 110 }).addTo(map)
      map.attributionControl.setPrefix('')
      map.attributionControl.addAttribution(
        l({
          fr: 'Frontières © Natural Earth · tracé OSRM',
          en: 'Borders © Natural Earth · route by OSRM',
        }),
      )

      const pays = COTE_DIVOIRE as unknown as GeoJSON.Feature
      for (const ligne of LIGNES_D_EAU)
        L.geoJSON(pays, {
          interactive: false,
          style: { ...ligne, color: SABLE, fill: false, lineJoin: 'round' },
        }).addTo(map)
      L.geoJSON(pays, {
        interactive: false,
        style: { color: FORET, weight: 1, fillColor: 'url(#carte-pays)', fillOpacity: 1 },
      }).addTo(map)

      const legende = (texte: string, classe: string, position: L.LatLngExpression) => {
        const icone = document.createElement('span')
        icone.textContent = texte
        icone.ariaHidden = 'true'
        L.marker(position, {
          icon: L.divIcon({ className: `carte-legende ${classe}`, html: icone, iconSize: [0, 0] }),
          interactive: false,
          keyboard: false,
        }).addTo(map)
      }
      legende('Côte d’Ivoire', 'carte-legende--pays', [9.05, -5.75])
      legende(
        l({ fr: 'Golfe de Guinée', en: 'Gulf of Guinea' }),
        'carte-legende--mer',
        [4.08, -4.7],
      )

      carnet.clear()
      for (const { etape, numero } of ordre) {
        const repere = L.marker([etape.lat, etape.lng], {
          icon: L.divIcon({
            className: 'marqueur-etape',
            html: repereEtape(numero, nomCourt(etape.nom)),
            iconSize: [44, 44],
            iconAnchor: [22, 22],
          }),
          keyboard: true,
          riseOnHover: true,
        }).addTo(map)
        const ouvrir = () => navigate(`/destinations/${etape.slug}`)
        const choisir = () => setChoix(etape.slug)
        // À la souris, survoler choisit et cliquer ouvre. Au doigt, toucher choisit : la fiche
        // affichée sous la carte porte alors le lien.
        repere.on('mouseover', choisir)
        repere.on('click', ({ originalEvent }) => {
          choisir()
          if ((originalEvent as PointerEvent).pointerType !== 'touch') ouvrir()
        })
        const element = repere.getElement()
        element?.setAttribute('role', 'link')
        element?.setAttribute('aria-label', etape.nom)
        element?.addEventListener('focus', choisir)
        element?.addEventListener('keydown', (evenement) => {
          if (evenement.key === 'Enter') ouvrir()
        })
        carnet.set(etape.slug, repere)
      }

      const nommer = () => {
        const petite = conteneur.clientWidth < 640
        conteneur.dataset.petite = String(petite)
        const cotes = placerEtiquettes(
          ordre.map(({ etape }) => ({
            nom: nomCourt(etape.nom),
            ...map.latLngToContainerPoint([etape.lat, etape.lng]),
          })),
          { largeur: conteneur.clientWidth, hauteur: conteneur.clientHeight },
          petite ? REPERE_MOBILE : REPERE,
        )
        ordre.forEach(({ etape }, i) => {
          const element = carnet.get(etape.slug)?.getElement()
          if (element) element.dataset.cote = cotes[i]
        })
      }
      const auDoigt = window.matchMedia('(pointer: coarse)').matches
      let zoomDepart = 0
      const libererGlissement = () => {
        if (auDoigt) map.dragging[map.getZoom() > zoomDepart + 0.05 ? 'enable' : 'disable']()
      }
      const cadrer = () => {
        map.fitBounds(CADRE_PAYS, {
          animate: false,
          paddingTopLeft: [16, 20],
          paddingBottomRight: [16, 48],
        })
        zoomDepart = map.getZoom()
        libererGlissement()
        nommer()
      }
      map.on('zoomend', () => {
        libererGlissement()
        nommer()
      })
      map.on('resize', cadrer)
      cadrer()
      // Agrandir va vers l'étape choisie ; réduire jusqu'au bout remontre le pays entier.
      zoomer.current = (sens, vers) => {
        const zoom = map.getZoom() + sens
        if (zoom <= zoomDepart + 0.05) cadrer()
        else map.setView([vers.lat, vers.lng], Math.min(zoom, map.getMaxZoom()))
      }

      // Les étapes se lisent tout de suite ; la route arrive quand le service a répondu.
      const traces = await tracerParcours(ordre.map(({ etape }) => etape))
      if (annule) return
      traces.forEach((trace, i) => {
        // OSRM renvoie `[longitude, latitude]`, Leaflet attend l'inverse.
        const points = trace.coordinates.map(([lng, lat]) => [lat, lng] as L.LatLngTuple)
        for (const style of [
          { color: FORET, weight: 6, opacity: 0.45 },
          { color: OR, weight: 2.5, opacity: 1 },
        ]) {
          const ligne = L.polyline(points, {
            ...style,
            className: 'trace-etape',
            interactive: false,
            noClip: true,
          }).addTo(map)
          const element = ligne.getElement() as SVGPathElement | undefined
          element?.setAttribute('pathLength', '1')
          element?.style.setProperty('--rang', String(i))
          // Le navigateur doit avoir vu la ligne cachée avant de la tracer.
          element?.getBoundingClientRect()
        }
      })
      setEtat(traces.every((trace) => trace.calcule) ? 'prete' : 'repli')
    }

    demarer().catch(() => {
      if (!annule) setEtat('repli')
    })
    return () => {
      annule = true
      carnet.clear()
      zoomer.current = null
      carte?.remove()
    }
  }, [ordre, l, navigate])

  // Le repère de l'étape choisie passe devant les autres.
  useEffect(() => {
    for (const [slug, repere] of reperes.current) {
      const actif = slug === active?.etape.slug
      repere.setZIndexOffset(actif ? 1000 : 0)
      repere.getElement()?.toggleAttribute('data-actif', actif)
    }
  }, [active, etat])

  // La photo de la fiche se charge à l'approche de la carte : plus tôt, elle ralentit la grande
  // photo du haut de la page. La route, elle, se trace quand la carte est à l'écran.
  useEffect(() => {
    const conteneur = cadre.current
    if (!conteneur) return
    const guetter = (faire: () => void, options: IntersectionObserverInit) => {
      const guet = new IntersectionObserver(([entree]) => {
        if (!entree?.isIntersecting) return
        faire()
        guet.disconnect()
      }, options)
      guet.observe(conteneur)
      return () => guet.disconnect()
    }
    const oublier = [
      guetter(() => setProche(true), { rootMargin: '300px' }),
      guetter(() => setVue(true), { threshold: 0.35 }),
    ]
    return () => oublier.forEach((fin) => fin())
  }, [])

  if (!active) return null
  const { film } = active
  const photo = film?.image || active.etape.image

  return (
    <div className={cn('grid gap-5 lg:grid-cols-12', className)}>
      <div className="flex flex-col gap-3 lg:col-span-8">
        <div
          data-tracee={(vue && etat !== 'chargement') || undefined}
          className="carte-parcours relative grow overflow-hidden rounded-md bg-sand-100"
        >
          <svg aria-hidden width="0" height="0" className="absolute">
            <linearGradient id="carte-pays" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0" stopColor="var(--color-forest-700)" />
              <stop offset="0.55" stopColor="var(--color-forest-900)" />
              <stop offset="1" stopColor="var(--color-forest-950)" />
            </linearGradient>
          </svg>
          <div
            ref={cadre}
            role="region"
            aria-label={l({
              fr: 'Carte du parcours X’PLORE en Côte d’Ivoire',
              en: 'Map of the X’PLORE route across Côte d’Ivoire',
            })}
            className="cadre-carte"
          />
          <div className="absolute right-3 top-3 z-10 flex divide-x divide-sand-300 overflow-hidden rounded-md border border-sand-300 bg-sand-50">
            {(
              [
                [1, Plus, l({ fr: 'Agrandir la carte', en: 'Zoom in' })],
                [-1, Minus, l({ fr: 'Réduire la carte', en: 'Zoom out' })],
              ] as const
            ).map(([sens, Icone, nom]) => (
              <button
                key={sens}
                type="button"
                aria-label={nom}
                onClick={() => zoomer.current?.(sens, active.etape)}
                className="grid size-11 place-items-center text-ink-900 transition-colors duration-(--d-fast) hover:bg-sand-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-clay-600"
              >
                <Icone aria-hidden className="size-4" />
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="text-caption text-ink-500">
          {etat === 'chargement' && l({ fr: 'Chargement du tracé…', en: 'Drawing the route…' })}
          {etat === 'prete' &&
            l({
              fr: 'Tracé calculé par les routes les plus courtes entre les étapes, dans l’ordre de la saison.',
              en: 'Route drawn along the shortest roads between stops, in season order.',
            })}
          {etat === 'repli' &&
            l({
              fr: 'Service de routage indisponible : les étapes sont reliées en ligne droite. Ce tracé est calculé, pas la trace réelle du voyage.',
              en: 'Routing service unavailable: stops are joined by straight lines. This path is computed, not the actual journey.',
            })}
        </p>
      </div>

      <div className="flex flex-col gap-5 lg:col-span-4">
        <Link
          to={`/destinations/${active.etape.slug}`}
          className="group relative isolate flex min-h-72 grow flex-col justify-end overflow-hidden rounded-md bg-night-900 p-6 text-cream-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay-600"
        >
          <span key={active.etape.slug} className="fiche-etape absolute inset-0 -z-10 block">
            {photo && proche ? (
              <LazyImage
                src={photo}
                alt=""
                sizes="(min-width: 1024px) 33vw, 100vw"
                className="h-full w-full bg-night-900"
                imgClassName="group-hover:scale-[1.03]"
              />
            ) : photo ? null : (
              <FondMotif numero={active.numero} />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-night-900/90 via-night-900/45 to-transparent" />
          </span>
          <span className="label-caps">
            {l({ fr: 'Étape', en: 'Stop' })} {active.numero}
            {film ? ` · ${txt(film, 'titre', langue)}` : ''}
          </span>
          <span className="mt-2 font-display uppercase text-heading-md">{active.etape.nom}</span>
          <span className="mt-3 inline-flex items-center gap-2 text-button font-semibold">
            {l({ fr: 'Voir l’étape', en: 'View the stop' })}
            <ArrowUpRight
              aria-hidden
              className="size-4 transition-transform duration-(--d-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </Link>

        <ol className="border-b border-sand-300">
          {ordre.map(({ etape, numero, film: sonFilm }) => {
            const choisie = etape.slug === active.etape.slug
            return (
              <li key={etape.slug}>
                <Link
                  to={`/destinations/${etape.slug}`}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setChoix(etape.slug)}
                  onFocus={() => setChoix(etape.slug)}
                  className={cn(
                    'grid min-h-12 grid-cols-[2.25rem_1fr_auto] items-baseline gap-x-2 border-t py-3 transition-colors duration-(--d-fast) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-clay-600',
                    choisie ? 'border-clay-600 text-clay-600' : 'border-sand-300 text-ink-900',
                  )}
                >
                  <span aria-hidden className="label-caps tnum text-clay-600">
                    {numero}
                  </span>
                  <span className="font-display uppercase text-heading-sm">{etape.nom}</span>
                  {sonFilm ? (
                    <span className="text-caption text-ink-500">
                      {txt(sonFilm, 'titre', langue)}
                    </span>
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
