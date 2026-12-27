import { useLangue } from '@/i18n/contexteLangue'
import { AUDIENCE, AUDIENCE_PROFILS } from '@/acces/preuves'
import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'
import { formatNombre } from '@/lib/format'

type LigneAudience = (typeof AUDIENCE)[number]

/**
 * Audience de Prince Edja (CDC T-120), lue dans l'admin.
 *
 * Une seule ligne : le nombre d'abonnés en très grand. Plusieurs plateformes : un tableau, où une
 * colonne n'apparaît que si au moins une plateforme la remplit. Un chiffre non fourni n'est ni
 * inventé ni annoncé « à fournir » (audit V2-03, décision § 8.5).
 */
export function Audience() {
  const { l } = useLangue()
  const lignes = AUDIENCE.filter((ligne) => ligne.taille !== null || ligne.portee !== null)
  const profils = AUDIENCE_PROFILS.filter((profil) => profil.valeur !== null)
  const colonnes = [
    {
      titre: l({ fr: 'Abonnés', en: 'Followers' }),
      valeur: (ligne: LigneAudience) => ligne.taille !== null && formatNombre(ligne.taille),
    },
    {
      titre: l({ fr: 'Portée mensuelle', en: 'Monthly reach' }),
      valeur: (ligne: LigneAudience) => ligne.portee !== null && formatNombre(ligne.portee),
    },
    {
      titre: l({ fr: 'Validé le', en: 'Checked on' }),
      valeur: (ligne: LigneAudience) => ligne.date,
    },
  ].filter((colonne) => lignes.some((ligne) => colonne.valeur(ligne)))
  const seule = lignes.length === 1 ? lignes[0] : undefined

  return (
    <Section tone="light" container={false} className="marge-large scroll-mt-32" id="audience">
      <div className="grid gap-x-5 gap-y-10 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          <Eyebrow>{l({ fr: 'L’audience', en: 'The audience' })}</Eyebrow>
          <h2 className="font-display uppercase text-display-lg">
            {l({ fr: 'Qui écoute', en: 'Who is listening' })}
            <span aria-hidden className="text-clay-500">
              .
            </span>
          </h2>
        </div>

        {seule ? (
          <Reveal className="lg:col-span-7">
            <p className="label-caps text-ink-500">{seule.plateforme}</p>
            <dl className="mt-2 flex flex-wrap items-end gap-x-12 gap-y-6">
              {colonnes.map((colonne, rang) => (
                <div key={colonne.titre} className="flex flex-col-reverse">
                  <dt className="text-body-lg text-ink-700">{colonne.titre}</dt>
                  <dd
                    className={cn(
                      'font-display whitespace-nowrap text-ink-900 tnum',
                      rang === 0 ? 'text-display-xl' : 'text-heading-md',
                    )}
                  >
                    {colonne.valeur(seule)}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ) : null}

        {/* Cadre défilant et focusable : à 390 px, un tableau large déborde (audit V2-07). */}
        {lignes.length > 1 ? (
          <div
            role="region"
            aria-label={l({ fr: 'Audience par plateforme', en: 'Audience by platform' })}
            tabIndex={0}
            className="relative overflow-x-auto lg:col-span-12"
          >
            <table className="w-full border-b border-sand-300 text-left">
              <thead>
                <tr className="label-caps text-ink-500">
                  <th scope="col" className="py-3 pr-4">
                    {l({ fr: 'Plateforme', en: 'Platform' })}
                  </th>
                  {colonnes.map((colonne) => (
                    <th key={colonne.titre} scope="col" className="py-3 pr-4">
                      {colonne.titre}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lignes.map((ligne) => (
                  <tr key={ligne.plateforme} className="border-t border-sand-300 align-baseline">
                    <th scope="row" className="py-5 pr-4 text-body-lg font-semibold text-ink-900">
                      {ligne.plateforme}
                    </th>
                    {colonnes.map((colonne, rang) => (
                      <td
                        key={colonne.titre}
                        className={cn(
                          'py-5 pr-4 whitespace-nowrap tnum',
                          rang === 0
                            ? 'font-display text-heading-md text-ink-900'
                            : 'text-body text-ink-700',
                        )}
                      >
                        {colonne.valeur(ligne) || (
                          <>
                            <span aria-hidden>—</span>
                            <span className="sr-only">
                              {l({ fr: 'non communiqué', en: 'not disclosed' })}
                            </span>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {profils.length > 0 ? (
          <dl className="grid gap-6 sm:grid-cols-2 lg:col-span-12 lg:grid-cols-4">
            {profils.map((profil) => (
              <div key={profil.label} className="border-t border-sand-300 pt-4">
                <dt className="label-caps text-ink-500">{profil.label}</dt>
                <dd className="mt-1 text-body text-ink-900">{profil.valeur}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </Section>
  )
}
