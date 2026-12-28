/**
 * Couche d'accès — preuves, presse, parcours, audience et contenus éditoriaux courts. Les étapes
 * d'étude de cas restent dans `src/data/`.
 */
import { MILESTONES as JALONS_DEPART, PRESS as PRESSE_DEPART } from '@/data/content'
import { PARTENAIRES as PARTENAIRES_DEPART, type Partenaire } from '@/data/collaborations'
import { DISTINCTIONS as DISTINCTIONS_DEPART } from '@/data/distinctions'
import { OFFRES as OFFRES_DEPART, type Offre } from '@/data/offres'
import { CONTACT_MOTIFS as MOTIFS_DEPART, UNIVERS as UNIVERS_DEPART } from '@/data/content'
import { AUDIENCE as AUDIENCE_DEPART, type LigneAudience } from '@/data/audience'
import { GALLERY as GALLERY_DEPART, GALLERY_QUOTE } from '@/data/gallery'
import { entreGuillemets } from '@/lib/typographie'
import type { ContactMotif, Distinction, Milestone, PressItem, Univers, GalleryItem } from '@/types'
import {
  versDistinction,
  versGalerie,
  versJalon,
  versOffre,
  versPartenaire,
  versPresse,
  versUnivers,
  type DistinctionPublique,
  type GaleriePublique,
  type JalonPublic,
  type OffrePublique,
  type PartenairePublic,
  type PressePublique,
  type UniversPublic,
} from './adaptateurs'
import { CHEMINS } from './projets'
import { parOrdre } from './ordre'
import { imageDuFilm } from './photos-provisoires'
import { lireFamille, SOURCE_API, surDonnees } from './source'

export { AUDIENCE_PROFILS } from '@/data/audience'
export type { LigneAudience } from '@/data/audience'
export type { Partenaire } from '@/data/collaborations'
export { ETAPES_CAS } from '@/data/offres'
export type { Offre } from '@/data/offres'

export let PRESS: PressItem[] = []
/** Citation de presse de l'accueil : celle de la parution à la une, sinon celle de départ. */
export let CITATION_PRESSE: typeof GALLERY_QUOTE = GALLERY_QUOTE
export let MILESTONES: Milestone[] = []
export let DISTINCTIONS: Distinction[] = []
export let PARTENAIRES: Partenaire[] = []
export let OFFRES: Offre[] = []
export let UNIVERS: Univers[] = []
export let GALLERY: GalleryItem[] = GALLERY_DEPART
export let AUDIENCE: LigneAudience[] = AUDIENCE_DEPART
export let CONTACT_MOTIFS: ContactMotif[] = MOTIFS_DEPART

interface MotifPublic {
  numero?: string
  ordre?: number
  titre?: string
  description?: string | null
  traduction?: { titre?: string; description?: string | null } | null
}
interface AudiencePublique {
  plateforme: string
  taille: number | null
  portee: number | null
  dateValidation: string | null
}

surDonnees(() => {
  if (!SOURCE_API) {
    PRESS = PRESSE_DEPART
    MILESTONES = JALONS_DEPART
    DISTINCTIONS = DISTINCTIONS_DEPART
    PARTENAIRES = PARTENAIRES_DEPART
    OFFRES = OFFRES_DEPART
    UNIVERS = UNIVERS_DEPART
    return
  }
  PRESS = parOrdre(lireFamille<PressePublique[]>('presse')).map(versPresse)
  const une = PRESS.find((p) => p.aLaUne && p.citation)
  CITATION_PRESSE = une
    ? {
        texte: entreGuillemets(une.citation ?? ''),
        source: une.source,
        date: une.date,
        url: une.url,
        avatar: une.avatar ?? '',
      }
    : { ...GALLERY_QUOTE, texte: entreGuillemets(GALLERY_QUOTE.texte) }
  MILESTONES = parOrdre(lireFamille<JalonPublic[]>('jalons')).map(versJalon)
  DISTINCTIONS = parOrdre(lireFamille<DistinctionPublique[]>('distinctions')).map(versDistinction)
  PARTENAIRES = lireFamille<PartenairePublic[]>('partenaires').map(versPartenaire)
  OFFRES = parOrdre(lireFamille<OffrePublique[]>('offres')).map(versOffre)
  UNIVERS = parOrdre(lireFamille<UniversPublic[]>('univers')).map((u) => versUnivers(u, CHEMINS))

  // Un lien ne mène qu'à un épisode réellement publié ; sinon, à la page de la série.
  const publies = new Set(
    lireFamille<{ slug: string }[]>('episodes').map((e) => `/xplore/${e.slug}`),
  )
  const lienSur = (g: GalleryItem): GalleryItem =>
    g.to?.startsWith('/xplore/') && !publies.has(g.to) ? { ...g, to: '/xplore' } : g
  const galerie = lireFamille<GaleriePublique[]>('galerie')
    .filter((g) => g.emplacement === 'accueil' && imageDuFilm(g.image?.url ?? ''))
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
    .map((g) => versGalerie(g, CHEMINS))
  // Sans image publiée, les visuels de départ tiennent la place (images historiques de la maison).
  GALLERY = (galerie.length > 0 ? galerie : GALLERY_DEPART).map(lienSur)

  AUDIENCE =
    lireFamille<AudiencePublique[] | null>('audience')?.map(({ dateValidation, ...ligne }) => ({
      ...ligne,
      ...(dateValidation ? { date: dateValidation } : {}),
    })) ?? AUDIENCE_DEPART

  // Un formulaire sans motif serait inutilisable : liste vide = motifs de départ.
  const motifs = lireFamille<MotifPublic[]>('motif-contact').map((m, index) => ({
    numero: m.numero ?? String(m.ordre ?? index + 1).padStart(2, '0'),
    titre: m.titre ?? m.traduction?.titre ?? '',
    description: m.description ?? m.traduction?.description ?? '',
  }))
  CONTACT_MOTIFS = motifs.length > 0 ? motifs : MOTIFS_DEPART
})
