import { Link } from 'react-router'
import { useEffect, useState } from 'react'
import { FOOTER_NAV, PAGES_LEGALES, SITE } from '@/acces/site'
import { useLocalTime } from '@/hooks/useLocalTime'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/Button'
import { useLangue } from '@/i18n/contexteLangue'
import { LangueSwitcher } from '@/components/layout/LangueSwitcher'

export function Footer() {
  const time = useLocalTime()
  // Année affichée à la volée côté client ; le serveur n'en sait rien — même hydratation.
  const [year, setYear] = useState<number | null>(null)
  useEffect(() => {
    const premiere = requestAnimationFrame(() => setYear(new Date().getFullYear()))
    return () => cancelAnimationFrame(premiere)
  }, [])
  const { l } = useLangue()
  // Une page légale pas encore écrite n'est pas proposée ; elle revient d'elle-même dès que son
  // texte est publié dans l'admin. Les mentions légales, obligatoires, restent toujours accessibles.
  const nonEcrites = new Set<string>(
    PAGES_LEGALES.filter((p) => !p.corps && p.chemin !== '/mentions-legales').map((p) => p.chemin),
  )

  return (
    <>
      <footer className="grain bg-night-900 text-cream-100">
        <Container className="pt-20 pb-10 lg:pt-28">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-5">
              <p className="label-caps text-gold-400">Contact</p>
              <h2 className="font-display uppercase text-display-lg">
                {l({ fr: 'Parlons du prochain récit', en: 'Let’s talk about the next story' })}
                <span aria-hidden className="text-clay-500">
                  .
                </span>
              </h2>
            </div>
            <Button to="/contact" variant="primary">
              {l({ fr: 'Travailler avec Prince', en: 'Work with Prince' })}
            </Button>
          </div>

          <hr aria-hidden className="mt-14 border-cream-100/25" />

          <div className="grid gap-10 pt-12 sm:grid-cols-2 lg:grid-cols-5">
            {FOOTER_NAV.map((bloc) => (
              <nav key={bloc.titre.fr} aria-label={l(bloc.titre)} className="space-y-3">
                <p className="label-caps text-cream-100/60">{l(bloc.titre)}</p>
                <ul className="space-y-2">
                  {bloc.liens.filter((lien) => !nonEcrites.has(lien.to)).map((lien) => (
                    <li key={`${bloc.titre.fr}-${lien.to}`}>
                      <Link
                        to={lien.to}
                        className="inline-flex min-h-11 items-center text-caption text-cream-100/80 underline-offset-4 transition-colors hover:text-clay-500 hover:underline"
                      >
                        {l(lien.libelle)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className="space-y-3">
              <p className="label-caps text-cream-100/60">Heure locale</p>
              <p className="font-display uppercase text-heading-sm">
                <time dateTime={time} className="tnum">
                  {time}
                </time>{' '}
                <span className="align-middle text-caption tracking-normal text-gold-400">
                  Abidjan · GMT
                </span>
              </p>
              <p className="text-caption text-cream-100/60">
                {l({ fr: 'Disponible pour partenariats, médias et événements.', en: 'Available for partnerships, media and events.' })}
              </p>
              <LangueSwitcher className="pt-2" />
            </div>
          </div>

          <div className="mt-14 flex flex-col justify-between gap-3 border-t border-cream-100/10 pt-6 sm:flex-row">
            <p className="label-caps text-cream-100/70">{SITE.devise}</p>
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex min-h-11 w-fit items-center text-caption text-cream-100/60 underline-offset-4 hover:text-cream-100 hover:underline"
            >
              {SITE.email}
            </a>
            <p className="label-caps text-cream-100/70">
              © {year ?? '\u2014'} {SITE.name} · Version 1.0
            </p>
          </div>
        </Container>
      </footer>
    </>
  )
}
