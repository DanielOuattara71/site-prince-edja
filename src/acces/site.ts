/**
 * Couche d'accès — identité, menu, pied de page, pages légales et réglages. Le menu du code sert
 * tant que l'équipe n'a pas enregistré le sien dans l'admin (contrat 1.25.0 § 42).
 */
import { srcSetDe } from '@/lib/images'
import {
  NAV_PRINCIPALE as NAV_DEPART,
  CTA_PRINCIPAL as CTA_DEPART,
  FOOTER_NAV as FOOTER_DEPART,
  filDariane,
  ENTREES_404 as ENTREES_404_DEPART,
  LANGUES,
  PAGES_LEGALES as PAGES_LEGALES_DEPART,
} from '@/data/navigation'
import type { BlocFooter, EntreeNav, LienNav, PageLegale } from '@/data/navigation'
import { CHEMINS } from './projets'
import { lireFamille, SOURCE_API, surDonnees } from './source'
import { cheminDeCible, versPageLegale, type CibleInterne, type PageLegalePublique } from './adaptateurs'
import type { CorpsPublie, MediasCorps } from '@/lib/corpsRiche'

/** Pages légales : le squelette parcours/résumé (`sections`) reste la référence hors mode API ;
 *  en mode API, une page publiée porte son corps riche en plus (CorpsRiche). */
export interface PageLegaleAvecCorps extends PageLegale {
  corps: CorpsPublie | null
  mediasCorps?: MediasCorps
}

import { SITE as SITE_DEPART, isDarkTop } from '@/data/site'
import type { SiteInfo } from '@/types'
import { photoFixe } from './photos'

/** CorpsPublié = tableau de nœuds OU { type:'doc', content:[...] }
    (l'API renvoie l'un ou l'autre, historiquement). */
function corpsVide(corps: CorpsPublie | null): boolean {
  if (Array.isArray(corps)) return corps.length === 0
  if (corps && typeof corps === 'object') {
    const c = corps as { type?: string; content?: unknown[] }
    if (c.type === 'doc' && Array.isArray(c.content)) return c.content.length === 0
  }
  return true
}

function construirePagesLegales(api: PageLegalePublique[]): PageLegaleAvecCorps[] {
  const parCle = new Map(api.map((p) => [p.cle, p]))
  return PAGES_LEGALES_DEPART.map((p) => {
    const trouvee = parCle.get(p.chemin.slice(1))
    if (!trouvee) return { ...p, corps: null }
    const fusion = versPageLegale(trouvee)
    const corps = (trouvee.traduction?.corps ?? null) as CorpsPublie | null
    return {
      ...p,
      titre: fusion.titre,
      resume: fusion.resume,
      sections: corpsVide(corps) ? p.sections : [],
      corps,
      mediasCorps: trouvee.mediasCorps,
    }
  })
}

export let PAGES_LEGALES: PageLegaleAvecCorps[] = construirePagesLegales([])

export let NAV_PRINCIPALE: EntreeNav[] = NAV_DEPART
export let CTA_PRINCIPAL: LienNav = CTA_DEPART
export let FOOTER_NAV: BlocFooter[] = FOOTER_DEPART
export let ENTREES_404: LienNav[] = ENTREES_404_DEPART

/** Libellé de l'admin : l'anglais est facultatif, le français le remplace. */
interface LibellePublic {
  fr: string
  en?: string | null
}
interface LienPublic {
  libelle: LibellePublic
  degre?: LibellePublic | null
  cible: CibleInterne
}
interface NavigationPublique {
  principale: (LienPublic & { enfants?: LienPublic[] | null })[]
  ctaPrincipal: LienPublic
  piedDePage: { titre: LibellePublic; liens: LienPublic[] }[]
  entrees404: LienPublic[]
}

const bilingue = (l: LibellePublic) => ({ fr: l.fr, en: l.en || l.fr })

/** Un lien dont la cible n'est plus publiée disparaît du menu : jamais de lien mort. */
function lien(l: LienPublic): LienNav[] {
  const to = cheminDeCible(l.cible, CHEMINS)
  if (!to) return []
  return [{ libelle: bilingue(l.libelle), to, ...(l.degre ? { degre: bilingue(l.degre) } : {}) }]
}

function appliquerNavigation(n: NavigationPublique | null): void {
  NAV_PRINCIPALE =
    n?.principale.flatMap((entree) => {
      const enfants = (entree.enfants ?? []).flatMap(lien)
      return lien(entree).map((l) => ({ ...l, ...(enfants.length > 0 ? { enfants } : {}) }))
    }) ?? NAV_DEPART
  CTA_PRINCIPAL = (n ? lien(n.ctaPrincipal)[0] : undefined) ?? CTA_DEPART
  FOOTER_NAV =
    n?.piedDePage.map((b) => ({ titre: bilingue(b.titre), liens: b.liens.flatMap(lien) })) ??
    FOOTER_DEPART
  ENTREES_404 = n?.entrees404.flatMap(lien) ?? ENTREES_404_DEPART
}

interface ReglagesPublics {
  /** Le serveur accepte les commandes (contrat 1.26.0 § 45). `boutiqueEnLigne` n'ouvre que les prix. */
  achatOuvert?: boolean
  languesActives: string[]
  /** Zones et tarifs saisis dans l'admin (contrat 1.28.0 § 47). */
  zonesLivraison?: ZoneLivraison[]
}

export interface ZoneLivraison {
  id: string
  nom: { fr: string; en?: string }
  frais: number
  delai?: { fr: string; en?: string }
  /** Retrait sur place : aucune adresse demandée. */
  retrait: boolean
}
export let ZONES_LIVRAISON: ZoneLivraison[] = []
/** Langues actives : le réglage admin pilote le sélecteur ; le français reste toujours offert. */
export let LANGUES_ACTIVES: typeof LANGUES = LANGUES
/**
 * Parcours d'achat ouvert. Fermé, les points d'entrée sont grisés et la demande de devis reste la
 * seule action. Le réglage « Vente en ligne » de l'admin affiche les prix ; l'achat demande en plus
 * l'accord du serveur (contrat 1.24.0 § 41).
 */
export let ACHAT_ACTIF = false

export { filDariane, LANGUES }
export type { Libelle, LienNav, EntreeNav, BlocFooter, FragmentFil } from '@/data/navigation'
export { PROMESSE_NEWSLETTER } from '@/data/newsletter'

/** Identité publique (contrat 1.20.0 § 37.2). */
interface IdentitePublique {
  nom: string
  email: string
  linkedin: string | null
  linkedinLabel: string | null
  localisation: string | null
  role: string | null
  signature: string | null
  manifeste: string | null
  devise: string | null
  mission: string | null
  tagline: string[]
  bio: string[]
  stats: {
    cle: string
    libelle: string
    valeur: number | null
    suffixe: string | null
    dateValidation: string | null
    source: string | null
    ordre: number
  }[]
  heroImage: { url: string } | null
}

/** La maison remplit l'identité depuis l'admin. Un champ vide laisse l'actif du dépôt en place :
 *  aucun texte n'est inventé pour combler ce que l'API ne fournit pas. */
function construireSite(identite: IdentitePublique | null): SiteInfo {
  const heros = photoFixe('accueil.heros')
  const imageHero = heros?.url ?? identite?.heroImage?.url
  const base: SiteInfo = {
    ...SITE_DEPART,
    heroImage: imageHero ?? SITE_DEPART.heroImage,
    heroSrcSet: imageHero ? srcSetDe(imageHero) : SITE_DEPART.heroSrcSet,
  }
  if (!identite) return base
  return {
    ...base,
    name: identite.nom || base.name,
    role: identite.role || base.role,
    signature: identite.signature || base.signature,
    manifeste: identite.manifeste || base.manifeste,
    tagline: identite.tagline?.length ? identite.tagline : base.tagline,
    devise: identite.devise || base.devise,
    mission: identite.mission || base.mission,
    bio: identite.bio?.length ? identite.bio : base.bio,
    email: identite.email || base.email,
    linkedin: identite.linkedin || base.linkedin,
    linkedinLabel: identite.linkedinLabel || base.linkedinLabel,
    localisation: identite.localisation || base.localisation,
    stats: identite.stats?.length ?? 0
      ? base.stats.map((s, index) => {
          const d = identite.stats?.find((x) => x.ordre === index + 1) ?? identite.stats?.[index]
          return {
            ...s,
            value: d?.valeur ?? s.value,
            suffix: d?.suffixe ?? s.suffix,
            label: d?.libelle || s.label,
            date: d?.dateValidation ?? s.date,
          }
        })
      : base.stats,
  }
}

export let SITE: SiteInfo = SITE_DEPART

surDonnees(() => {
  if (!SOURCE_API) return
  SITE = construireSite(lireFamille<IdentitePublique>('site'))
  PAGES_LEGALES = construirePagesLegales(lireFamille<PageLegalePublique[]>('pages-legales'))
  appliquerNavigation(lireFamille<NavigationPublique | null>('navigation'))
  const { languesActives, achatOuvert, zonesLivraison } = lireFamille<ReglagesPublics>('reglages')
  const visibles = LANGUES.filter((l) => languesActives.includes(l.code))
  LANGUES_ACTIVES = visibles.length > 0 ? visibles : LANGUES.filter((l) => l.code === 'fr')
  ACHAT_ACTIF = achatOuvert ?? false
  ZONES_LIVRAISON = zonesLivraison ?? []
})
export { isDarkTop }
