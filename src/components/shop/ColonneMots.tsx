import type { Libelle } from '@/acces/site'
import { useLangue } from '@/i18n/contexteLangue'
import { AfricanPattern } from '@/components/motifs/AfricanPattern'

interface Mot {
  mot: Libelle
  gloss: Libelle
  /**
   * Mot de la glosse à mettre en valeur : or, italique, serif. Absent = pas de mise
   * en valeur. On découpe la glosse sur ce mot plutôt que de le baliser à la main,
   * pour que la copie reste une phrase lisible dans le fichier de données.
   */
  emphase?: Libelle
}

const MOTS: Mot[] = [
  { mot: { fr: 'Mémoire', en: 'Memory' },
    gloss: {
      fr: 'Ce que le symbole retient avant de devenir un objet.',
      en: 'What the symbol holds before it becomes an object.',
    },
  },
  { mot: { fr: 'Transmission', en: 'Passing on' },
    gloss: {
      fr: 'Ce qu’il passe à celui qui le porte après vous.',
      en: 'What it hands to whoever wears it after you.',
    },
  },
  { mot: { fr: 'Matière', en: 'Material' },
    gloss: {
      fr: 'Bronze, laiton, argent : façonnés à la main.',
      en: 'Bronze, brass, silver: shaped by hand.',
    },
  },
  {
    mot: { fr: 'Édition', en: 'Edition' },
    gloss: {
      fr: 'Des séries numérotées, jamais reproduites à l’identique.',
      en: 'Numbered series, never reproduced identically.',
    },
    emphase: { fr: 'numérotées', en: 'Numbered' },
  },
]

function Filigrane() {
  // Texture, pas du texte : le nom est dessiné par `::before` (aucun nœud texte), ce qui le
  // sort du contrôle de contraste — un filigrane à 5 % ne peut pas, par nature, y satisfaire.
  return (
    <span
      aria-hidden
      data-filigrane="Prince Edja"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 translate-y-1/2 select-none text-center font-display text-display-xl uppercase leading-none tracking-[-0.03em] text-cream-100 opacity-5 before:content-[attr(data-filigrane)]"
    />
  )
}

/** Glosse, avec le mot mis en valeur en serif italique or. */
function Glosse({ entree }: { entree: Mot }) {
  const { l } = useLangue()
  const gloss = l(entree.gloss)
  const emphase = entree.emphase ? l(entree.emphase) : ''
  if (!emphase || !gloss.includes(emphase)) return <>{gloss}</>

  const [avant, apres] = gloss.split(emphase)

  return (
    <>
      {avant}
      {/* `font-quote` est la serif déjà présente (Fraunces). On n'ajoute pas de
          quatrième famille typographique pour un mot. */}
      <em className="font-quote italic text-gold-400">{emphase}</em>
      {apres}
    </>
  )
}

/**
 * Les quatre mots : un bloc éditorial compact, fond forêt.
 *
 * (L'ancien variante « scroll-staged » sur 240vh était dramatique mais improductive :
 * sans animation une capture devient un mur vide. Composition à plat lisible d'un coup
 * pour cette page.)
 */
export function ColonneMots() {
  const { l } = useLangue()
  return (
    <section className="relative overflow-hidden bg-forest-950 py-20 text-cream-100 lg:py-28">
      <Filigrane />
      {/* Motifs en crème mate sur la forêt : deux coins en écho, derrière le contenu. */}
      <AfricanPattern
        motif="linear-01"
        couleur="var(--color-cream-100)"
        opacite={0.07}
        className="-right-24 -top-24 h-80 w-80"
      />
      <AfricanPattern
        motif="spiral-02"
        couleur="var(--color-cream-100)"
        opacite={0.05}
        className="-bottom-24 -left-24 h-80 w-80"
      />
      {/* Le cauri se pose en sceau, entier dans le coin bas-droit : la règle du
          projet en fait une signature, pas une texture. */}
      <AfricanPattern
        motif="cauri-africain"
        couleur="var(--color-cream-100)"
        opacite={0.12}
        className="right-6 bottom-6 h-20 w-28 sm:h-24 sm:w-32 xl:h-32 xl:w-44"
      />
      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <dl className="grid gap-8 sm:grid-cols-2">
          {MOTS.map((entree) => (
            <div key={entree.mot.fr} className="border-t border-cream-100/25 pt-4">
              <dt className="font-display text-heading-md uppercase">{l(entree.mot)}</dt>
              <dd className="mt-2 max-w-sm text-body-lg text-cream-100/70">
                <Glosse entree={entree} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
