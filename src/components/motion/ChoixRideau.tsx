import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { cn } from '@/lib/cn'

/**
 * TEMPORAIRE : essai des trois couleurs du rideau, en local seulement (construction avec
 * `PUBLIC_ESSAI_RIDEAU=1`). À supprimer, avec sa ligne dans `App.tsx`, après le choix du client.
 */
const VERSIONS = {
  A: { nom: 'Noir', fond: 'var(--color-night-900)', lettres: 'var(--color-cream-100)', point: true },
  B: { nom: 'Vert', fond: 'var(--color-forest-950)', lettres: 'var(--color-cream-100)', point: false },
  C: { nom: 'Crème', fond: 'var(--color-sand-50)', lettres: 'var(--color-ink-900)', point: true },
}
type Version = keyof typeof VERSIONS
const CLE = 'pe:essai-rideau'

export default function ChoixRideau() {
  const [version, setVersion] = useState<Version>(
    () => (localStorage.getItem(CLE) as Version | null) ?? 'A',
  )
  const { pathname } = useLocation()
  const naviguer = useNavigate()
  const essai = { '/': '/boutique', '/boutique': '/' }[pathname]

  useEffect(() => {
    localStorage.setItem(CLE, version)
    const rideau = document.querySelector<HTMLElement>('[data-rideau]')
    const point = rideau?.querySelector<HTMLElement>('.rideau-point')
    if (!rideau || !point) return
    rideau.style.backgroundColor = VERSIONS[version].fond
    rideau.style.color = VERSIONS[version].lettres
    point.style.display = VERSIONS[version].point ? '' : 'none'
  }, [version])

  return (
    <div
      role="group"
      aria-label="Essai des couleurs du rideau"
      className="fixed bottom-4 left-4 z-60 flex items-center gap-1 rounded-full border border-sand-300 bg-sand-50 p-1 text-caption font-semibold text-ink-900"
    >
      {(Object.keys(VERSIONS) as Version[]).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === version}
          onClick={() => setVersion(v)}
          className={cn(
            'min-h-11 cursor-pointer rounded-full px-3',
            v === version && 'bg-ink-900 text-cream-100',
          )}
        >
          {v}
          <span className="max-sm:sr-only"> {VERSIONS[v].nom}</span>
        </button>
      ))}
      <button
        type="button"
        disabled={!essai}
        title={essai ? undefined : 'Depuis l’accueil ou la boutique'}
        onClick={() => essai && void naviguer(essai)}
        className="min-h-11 cursor-pointer rounded-full px-3 text-clay-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Essayer
      </button>
    </div>
  )
}
