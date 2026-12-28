import type { EntreeArchive } from '@/acces/projets'
import { LazyImage } from '@/components/media/LazyImage'
import { useLangue } from '@/i18n/contexteLangue'
import { libelleFiabilite } from '@/lib/fiabilite'

/** Une entrée documentée : sa photo si elle en a une, son texte, son niveau de preuve, ses sources. */
export function CarteArchive({ entree, niveau }: { entree: EntreeArchive; niveau: 2 | 3 }) {
  const { l } = useLangue()
  const Titre = `h${niveau}` as const
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-sand-200 bg-sand-50">
      {entree.image ? <LazyImage src={entree.image} alt={entree.titre} ratio="16/10" /> : null}
      <div className="flex flex-col gap-4 p-6 lg:p-8">
        <div className="space-y-2">
          <p className="label-caps text-ink-500">{entree.categorie}</p>
          <Titre className="font-display uppercase text-heading-sm text-ink-900">
            {entree.titre}
          </Titre>
          {entree.epoque ? <p className="text-caption text-ink-500">{entree.epoque}</p> : null}
          {entree.fiabilite ? (
            <p className="label-caps inline-flex rounded-full bg-sand-200/70 px-3 py-1 text-ink-700">
              {l(libelleFiabilite(entree.fiabilite))}
            </p>
          ) : null}
        </div>
        <div className="space-y-3 border-t border-sand-200 pt-3">
          {entree.texte.trim() ? (
            <p className="whitespace-pre-line text-body text-ink-700">{entree.texte}</p>
          ) : null}
          {entree.sources.length > 0 ? (
            <div className="space-y-1">
              <p className="label-caps text-ink-500">{l({ fr: 'Sources', en: 'Sources' })}</p>
              <ul className="list-disc space-y-1 pl-5 text-caption text-ink-700">
                {entree.sources.map((source) => (
                  <li key={source}>{source}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  )
}
