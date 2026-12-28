/**
 * Rendu de corps riches (Tiptap/ProseMirror document) du back end, en HTML **épuré**.
 *
 * Whitelist stricte de nœuds et de marques : toute chose inconnue est supprimée, jamais rendue.
 * Un lien externe passe par un `rel="noopener noreferrer"` + `target="_blank"`.
 *
 * Entrée : JSON issu du back end, jamais HTML. Une photo du texte n'y porte que son identifiant :
 * son adresse et sa description viennent de `mediasCorps` (§ 18.1). Une photo absente de cette
 * table (retirée de la médiathèque) s'efface.
 */
import { createContext, useContext, type ReactNode } from 'react'
import { Link } from 'react-router'
import { LazyImage } from '@/components/media/LazyImage'
import { cn } from '@/lib/cn'
import { espacesFrancaises } from '@/lib/typographie'
import type { ImagePublique } from '@/types'

export type MediasCorps = Record<string, ImagePublique>
const Medias = createContext<MediasCorps>({})

export interface CorpsMarque {
  type: string
  attrs?: Record<string, unknown>
}
export interface CorpsNoeud {
  type?: string
  attrs?: Record<string, unknown>
  content?: CorpsNoeud[]
  text?: string
  marks?: CorpsMarque[]
}
export interface CorpsDocument {
  type?: string
  content?: CorpsNoeud[]
}

/** Forme renvoyée par l'API : soit un tableau de nœuds, soit un document { type: 'doc', content: [] }. */
export type CorpsPublie = unknown

const TAG_MARQUES: Record<string, string> = {
  bold: 'strong',
  italic: 'em',
  underline: 'u',
  strike: 's',
  code: 'code',
}

function HrefValide(attrs: Record<string, unknown> | undefined): string | undefined {
  const href = typeof attrs?.['href'] === 'string' ? attrs['href'].toString() : undefined
  if (!href) return undefined
  if (/^(https?:|mailto:|\/(?!\/))/i.test(href)) return href
  return undefined
}

function avecMarques(node: CorpsNoeud, enfants: ReactNode): ReactNode {
  return (node.marks ?? []).reduceRight<ReactNode>((acc, marque) => {
    if (marque.type === 'link') {
      const href = HrefValide(marque.attrs)
      if (!href) return acc
      const classe = 'text-clay-600 underline-offset-4 hover:underline'
      if (href.startsWith('/'))
        return (
          <Link key="lien" to={href} className={classe}>
            {acc}
          </Link>
        )
      const externe = /^https?:/i.test(href)
      return (
        <a
          href={href}
          {...(externe ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          key="lien"
          className={classe}
        >
          {acc}
        </a>
      )
    }
    const tag = TAG_MARQUES[marque.type]
    if (!tag) return acc
    const El = tag as 'strong' | 'em' | 'u' | 's' | 'code'
    return tag === 'code' ? (
      <code key={marque.type} className="rounded bg-sand-200 px-1 py-0.5 text-[0.95em]">
        {acc}
      </code>
    ) : (
      <El key={marque.type}>{acc}</El>
    )
  }, enfants)
}

function PhotoDuTexte({ id }: { id: unknown }) {
  const photo = useContext(Medias)[String(id)]
  if (!photo) return null
  const { largeur, hauteur } = photo
  const enHauteur = Boolean(largeur && hauteur && hauteur > largeur)
  return (
    <LazyImage
      src={photo.url}
      alt={photo.alt}
      sizes="(max-width: 768px) 100vw, 768px"
      ratio={largeur && hauteur ? `${largeur}/${hauteur}` : '3/2'}
      // Une photo en hauteur, sur toute la colonne, dépassait la hauteur de l'écran.
      className={cn('my-8 rounded-xl', enHauteur && 'mx-auto max-w-md')}
    />
  )
}

function rendreNoeud(node: CorpsNoeud, i: number): ReactNode {
  switch (node.type) {
    case 'paragraph':
      return (
        <p key={i} className="text-body text-ink-700">
          {rendreContenu(node.content, i)}
        </p>
      )
    case 'heading': {
      const niveau = Number(node.attrs?.['level']) || 2
      // Un titre est plus près du texte qu'il annonce que de celui qu'il suit.
      if (niveau <= 2)
        return (
          <h2
            key={i}
            className="pt-6 font-display uppercase text-heading-sm text-ink-900 first:pt-0"
          >
            {rendreContenu(node.content, i)}
          </h2>
        )
      return (
        <h3 key={i} className="pt-3 text-body-lg font-bold text-ink-900 first:pt-0">
          {rendreContenu(node.content, i)}
        </h3>
      )
    }
    case 'bulletList':
      return (
        <ul key={i} className="list-disc space-y-1 pl-5 marker:text-ink-500">
          {rendreContenu(node.content, i)}
        </ul>
      )
    case 'orderedList':
      return (
        <ol
          key={i}
          start={Number(node.attrs?.['start']) || undefined}
          className="list-decimal space-y-1 pl-5 marker:text-ink-500"
        >
          {rendreContenu(node.content, i)}
        </ol>
      )
    case 'listItem':
      return (
        <li key={i} className="text-body text-ink-700">
          {rendreContenu(node.content, i)}
        </li>
      )
    case 'blockquote':
      return (
        <blockquote key={i} className="my-8 border-l-2 border-clay-500 pl-6 font-quote italic text-ink-900 [&_p]:text-heading-sm [&_p]:text-ink-900">
          {rendreContenu(node.content, i)}
        </blockquote>
      )
    case 'image':
      return <PhotoDuTexte key={i} id={node.attrs?.['mediaId']} />
    case 'hardBreak':
      return <br key={i} />
    case 'horizontalRule':
      return <hr key={i} className="my-10 border-sand-300" />
    case 'text':
      return node.text != null ? avecMarques(node, espacesFrancaises(node.text)) : null
    default:
      return null
  }
}

function rendreContenu(noeuds: CorpsNoeud[] | undefined, iParent: number): ReactNode {
  if (!noeuds) return null
  return noeuds.map((n, i) => rendreNoeud(n, iParent * 1000 + i))
}

/** Normalise le corps riche : l'API renvoie directement un tableau de nœuds, ou un doc `{type:'doc', content:[...]}`. */
function normaliserCorps(corps: unknown): CorpsNoeud[] | null {
  if (Array.isArray(corps)) return corps as CorpsNoeud[]
  if (corps && typeof corps === 'object' && (corps as { type?: string }).type === 'doc') {
    const contenu = (corps as { content?: CorpsNoeud[] }).content
    return Array.isArray(contenu) ? contenu : null
  }
  return null
}

export function CorpsRiche({ corps, medias = {} }: { corps: unknown; medias?: MediasCorps }) {
  const noeuds = normaliserCorps(corps)
  if (!noeuds || noeuds.length === 0) return null
  return (
    <Medias value={medias}>
      <div className="space-y-4">{rendreContenu(noeuds, 0)}</div>
    </Medias>
  )
}
