import { useLangue } from '@/i18n/contexteLangue'

/** Attente d'une page de détail, au même rythme que son contenu. */
export function FicheSquelette() {
  return (
    <div aria-busy="true" className="space-y-10 pt-32">
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-32 rounded bg-sand-200" />
        <div className="h-12 w-2/3 rounded bg-sand-200" />
        <div className="aspect-4/3 w-full rounded-md bg-sand-200" />
      </div>
      <span className="sr-only">Chargement…</span>
    </div>
  )
}

export function ErreurBoutique({ onReessayer }: { onReessayer: () => void }) {
  const { l } = useLangue()
  return (
    <div
      role="alert"
      className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-md border border-clay-600 bg-sand-100 px-5 py-4"
    >
      <p className="text-body text-ink-700">
        {l({
          fr: 'Les produits n’ont pas pu être chargés. Les données connues restent affichées.',
          en: 'Products could not be loaded. The last known data is still shown.',
        })}
      </p>
      <button
        type="button"
        onClick={onReessayer}
        className="min-h-11 rounded-full bg-night-900 px-5 text-button font-semibold text-cream-100"
      >
        {l({ fr: 'Réessayer', en: 'Retry' })}
      </button>
    </div>
  )
}
