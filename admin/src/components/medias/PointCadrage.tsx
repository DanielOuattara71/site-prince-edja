import type { Media } from '@/api/schemas/medias'
import { t } from '@/i18n/fr'

type Point = Media['cadrage']

/** Formats où le site rogne une photo : une carte, un écran de téléphone, un bandeau. */
const FORMATS = [
  ['cadrage.carte', 'aspect-[4/3] w-32'],
  ['cadrage.telephone', 'aspect-[9/16] w-20'],
  ['cadrage.bandeau', 'aspect-[21/9] w-48'],
] as const

/**
 * Point de l'image à garder visible quand le site la rogne (contrat 1.26.0 § 44) : un clic sur la
 * photo, ou les deux curseurs au clavier. Les aperçus montrent le résultat tout de suite.
 */
export function PointCadrage({
  url,
  valeur,
  surChange,
  desactive,
}: {
  url: string
  valeur: Point
  surChange: (point: Point) => void
  desactive: boolean
}) {
  const position = { objectPosition: `${valeur.x}% ${valeur.y}%` }
  return (
    <fieldset disabled={desactive} className="space-y-3">
      <legend className="text-body font-semibold text-ink-900">{t('cadrage.titre')}</legend>
      <p className="text-caption text-ink-700">{t('cadrage.aide')}</p>
      <div className="relative">
        <img src={url} alt="" className="w-full rounded-md bg-sand-200" />
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          className="absolute inset-0 cursor-crosshair"
          onClick={(evenement) => {
            const cadre = evenement.currentTarget.getBoundingClientRect()
            surChange({
              x: Math.round(((evenement.clientX - cadre.left) / cadre.width) * 100),
              y: Math.round(((evenement.clientY - cadre.top) / cadre.height) * 100),
            })
          }}
        >
          <span
            className="absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cream-100 bg-clay-600"
            style={{ left: `${valeur.x}%`, top: `${valeur.y}%` }}
          />
        </button>
      </div>
      {(['x', 'y'] as const).map((axe) => (
        <label key={axe} className="block text-caption text-ink-700">
          {t(`cadrage.${axe}`)} : {valeur[axe]} %
          <input
            type="range"
            min={0}
            max={100}
            value={valeur[axe]}
            onChange={(evenement) =>
              surChange({ ...valeur, [axe]: Number(evenement.target.value) })
            }
            className="block min-h-11 w-full accent-clay-600"
          />
        </label>
      ))}
      <ul className="flex flex-wrap items-end gap-3">
        {FORMATS.map(([cle, classe]) => (
          <li key={cle} className="space-y-1 text-caption text-ink-700">
            <img
              src={url}
              alt=""
              style={position}
              className={`rounded-md bg-sand-200 object-cover ${classe}`}
            />
            {t(cle)}
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
