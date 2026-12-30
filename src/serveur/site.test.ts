// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Dependances } from './site'
import { article, image, instantane, produit } from './instantane-essai'

vi.stubEnv('PUBLIC_DATA_SOURCE', 'api')
const { creerServeurDuSite } = await import('./site')
const { pagesDuSite, rendreRoute } = await import('@/entry-server')
// Le premier rendu charge toutes les pages : fait ici, il ne compte dans la durée d'aucun essai.
await rendreRoute('/', 'https://site.test')

/** Le site sans reconstruction : ce que l'API publie est dans le HTML, tout de suite. */
const GABARIT =
  '<!doctype html><html><head><title>x</title>\n<meta property="og:title" content="x" /></head><body><div id="root"></div>\n</body></html>'
const SECRET = 'secret-de-purge-factice-assez-long-000'

let api: { fr: unknown; en?: unknown; statut: number; appels: number }
let vidages: string[][]
let partage: Map<string, unknown>
let travaux: Promise<unknown>[]
let horloge: number

function serveur(surcharges: Partial<Dependances> = {}) {
  return creerServeurDuSite({
    gabarit: GABARIT,
    api: 'https://api.test',
    origine: 'https://site.test',
    secret: SECRET,
    memoire: {
      lire: (cle) => Promise.resolve(partage.get(cle) ?? null),
      ecrire: (cle, valeur) => Promise.resolve(void partage.set(cle, valeur)),
    },
    vider: (etiquettes) => Promise.resolve(void vidages.push(etiquettes)),
    arrierePlan: (travail) => void travaux.push(travail),
    attendre: () => Promise.resolve(),
    maintenant: () => horloge,
    appeler: ((url: string) => {
      if (!url.startsWith('https://api.test')) return Promise.resolve(new Response('ok'))
      api.appels += 1
      if (api.statut !== 200) return Promise.resolve(new Response('', { status: api.statut }))
      const langue = url.endsWith('en') ? 'en' : 'fr'
      const donnees = (langue === 'en' ? api.en : undefined) ?? { ...(api.fr as object), langue }
      return Promise.resolve(Response.json(donnees))
    }) as typeof fetch,
    ...surcharges,
  })
}
const lire = async (s: ReturnType<typeof serveur>, chemin: string) => {
  const r = await s.traiter(new Request(`https://site.test${chemin}`))
  return { r, html: await r.text() }
}
const vider = (s: ReturnType<typeof serveur>, secret = SECRET) =>
  s.traiter(
    new Request('https://site.test/vider-cache', {
      method: 'POST',
      headers: { authorization: `Bearer ${secret}` },
    }),
  )

beforeEach(() => {
  api = { fr: instantane({ produits: [produit('alpha')] }), statut: 200, appels: 0 }
  vidages = []
  partage = new Map()
  travaux = []
  horloge = 1_000_000
})

describe('pages', () => {
  it('rend une fiche complète : contenu, balises, produit structuré, cache étiqueté', async () => {
    const { r, html } = await lire(serveur(), '/boutique/alpha')
    expect(r.status).toBe(200)
    // Le titre géant est découpé en lettres : on lit son texte, sans les balises.
    const titre = /<h1[^>]*aria-label="Pièce alpha"[^>]*>(.*?)<\/h1>/s.exec(html)?.[1] ?? ''
    expect(titre.replace(/<[^>]+>/g, '')).toBe('Pièce alpha.')
    expect(html).toContain('<title>Pièce alpha · Edja Shop</title>')
    expect(html).toContain('<link rel="canonical" href="https://site.test/boutique/alpha" />')
    expect(html).toContain('"@type":"Product"')
    expect(html).toContain('"priceCurrency":"XOF"')
    expect(html).toContain('id="donnees-du-site"')
    expect(html.match(/<title>/g)).toHaveLength(1)
    expect(r.headers.get('vercel-cache-tag')).toBe('site,produit-alpha')
    expect(r.headers.get('vercel-cdn-cache-control')).toContain('s-maxage')
    expect(r.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate')
  })

  it('la photo du héros et le texte d’accueil viennent de l’API, l’image est prioritaire', async () => {
    api.fr = instantane({
      'photos-fixes': [
        { cle: 'accueil.heros', libelle: 'x', formatConseille: null, image: image('heros') },
      ],
    })
    const { html } = await lire(serveur(), '/')
    expect(html).toContain('Manifeste exemple')
    const entete = html.slice(0, html.indexOf('</head>'))
    expect(entete).toMatch(/<link rel="preload" as="image"[^>]*heros/)
  })

  it('une adresse inconnue répond une vraie 404, hors index', async () => {
    for (const chemin of ['/boutique/inconnue', '/journal/inconnu', '/nimporte-quoi']) {
      const { r, html } = await lire(serveur(), chemin)
      expect(r.status, chemin).toBe(404)
      expect(html).toContain('noindex, follow')
      expect(html).toMatch(/<h1/)
    }
    expect((await lire(serveur(), '/assets/absent.js')).r.status).toBe(404)
  })

  it('panier, commande et lettre ne sont jamais dans le cache partagé', async () => {
    for (const chemin of ['/commande', '/commande/PE-1', '/newsletter/confirmation']) {
      const { r, html } = await lire(serveur(), chemin)
      expect(r.status).toBe(200)
      expect(r.headers.get('cache-control')).toBe('private, no-store')
      expect(r.headers.get('vercel-cdn-cache-control')).toBeNull()
      expect(html).toContain('<div id="root"></div>')
    }
  })

  it('un texte de l’API ne peut pas sortir de sa balise', async () => {
    api.fr = instantane({
      produits: [produit('alpha', { nom: '</script><script>alert(1)</script>' })],
    })
    const { html } = await lire(serveur(), '/boutique/alpha')
    expect(html).not.toContain('<script>alert(1)')
  })

  it('toutes les pages se rendent avec un titre, même sans aucun contenu', async () => {
    api.fr = instantane({ articles: [article('un')], produits: [produit('alpha')] })
    const s = serveur()
    await lire(s, '/')
    for (const { chemin, indexable } of pagesDuSite()) {
      const rendue = await rendreRoute(chemin, 'https://site.test')
      expect(rendue?.html, chemin).toMatch(/<h1[\s>]/)
      expect(rendue?.indexable, chemin).toBe(indexable)
    }
    api.fr = instantane()
    await vider(s)
    for (const chemin of ['/', '/boutique', '/journal', '/xplore', '/presse', '/a-propos'])
      expect((await lire(s, chemin)).r.status, chemin).toBe(200)
  })

  it('un article publié sans PDF n’est pas annoncé « en cours de rédaction »', async () => {
    api.fr = instantane({ articles: [article('un')] })
    const { html } = await lire(serveur(), '/journal/un')
    expect(html).toContain('Corps de un')
    expect(html).not.toContain('Rédaction en cours')
  })

  it('plan du site : pages publiées et indexables seulement', async () => {
    const { r, html } = await lire(serveur(), '/sitemap.xml')
    expect(r.headers.get('content-type')).toContain('application/xml')
    expect(html).toContain('<loc>https://site.test/boutique/alpha</loc>')
    expect(html).not.toContain('/mentions-legales')
    expect(html).not.toContain('/commande')
  })

  it('une ancienne adresse renvoie vers la nouvelle', async () => {
    api.fr = instantane({
      produits: [produit('beta')],
      redirections: [{ de: '/boutique/alpha', vers: '/boutique/beta' }],
    })
    const { r } = await lire(serveur(), '/boutique/alpha')
    expect([r.status, r.headers.get('location')]).toEqual([308, '/boutique/beta'])
  })
})

describe('menu, pied de page et textes de l’admin', () => {
  it('remplacent ceux du code, sans lien vers un contenu non publié', async () => {
    const lien = (fr: string, cible: object) => ({ libelle: { fr }, cible })
    api.fr = instantane({
      navigation: {
        principale: [
          lien('Menu exemple', { type: 'page', cle: 'journal' }),
          lien('Lien mort', { type: 'contenu', ressource: 'articles', id: 'absent' }),
        ],
        ctaPrincipal: lien('Écrire', { type: 'page', cle: 'contact' }),
        piedDePage: [
          {
            titre: { fr: 'Bloc exemple' },
            liens: [lien('CGV', { type: 'page-legale', cle: 'cgv' })],
          },
        ],
        entrees404: [],
      },
      textes: { 'hero.ctaHistoire': { fr: 'Bouton exemple' } },
    })
    const { html } = await lire(serveur(), '/')
    expect(html).toContain('Menu exemple')
    expect(html).toContain('Bloc exemple')
    expect(html).toContain('Bouton exemple')
    expect(html).not.toContain('>Lien mort')
  })

  it('une page légale pas encore écrite reste polie, et quitte le pied de page', async () => {
    // Ancien texte resté dans la base : il annonçait aux visiteurs un travail interne.
    const textes = { 'legal.aFournir': { fr: 'Contenu à fournir' } }
    api.fr = instantane({ textes })
    // Ce que voit le visiteur : la page sans les données brutes qui la suivent.
    const affiche = async () =>
      (await lire(serveur(), '/cgv')).html.split('id="donnees-du-site"')[0] ?? ''
    const vide = await affiche()
    expect(vide).toContain('Page en préparation')
    expect(vide.includes('Contenu à fournir')).toBe(false)
    expect(vide).toContain('noindex')
    expect(vide).toContain('href="/mentions-legales"')
    expect(vide.includes('href="/cgv"')).toBe(false)

    api.fr = instantane({
      textes,
      'pages-legales': [
        {
          id: 'l1',
          cle: 'cgv',
          traduction: { titre: 'CGV', resume: '', corps: article('x').traduction.corps },
        },
      ],
    })
    partage.clear() // nouvelle publication : la mémoire commune est vidée
    const ecrite = await affiche()
    expect(ecrite).toContain('Corps de x')
    expect(ecrite.includes('Page en préparation')).toBe(false)
    expect(ecrite).toContain('href="/cgv"')
  })
})

describe('publication', () => {
  it('vide le cache : nouveau prix, puis vraie 404 après dépublication', async () => {
    const s = serveur()
    expect((await lire(s, '/boutique/alpha')).html).toContain('"price":1000')
    api.fr = instantane({ produits: [produit('alpha', { prixAffiche: 11111 })] })
    expect((await vider(s)).status).toBe(200)
    expect(vidages[0]).toEqual(['site'])
    expect((await lire(s, '/boutique/alpha')).html).toContain('"price":11111')
    api.fr = instantane()
    await vider(s)
    expect((await lire(s, '/boutique/alpha')).r.status).toBe(404)
  })

  it('une autre instance du serveur voit la publication par la mémoire partagée', async () => {
    const [a, b] = [serveur(), serveur()]
    await lire(b, '/')
    horloge += 1000
    api.fr = instantane({ produits: [produit('nouveau')] })
    await vider(a)
    expect((await lire(b, '/boutique/nouveau')).r.status).toBe(200)
  })

  it('refuse un mauvais secret, une autre méthode, ou l’absence de secret', async () => {
    expect((await vider(serveur(), 'faux')).status).toBe(401)
    expect((await vider(serveur({ secret: undefined }), '')).status).toBe(401)
    expect((await lire(serveur(), '/vider-cache')).r.status).toBe(405)
    expect(vidages).toEqual([])
  })

  it('API en panne pendant le vidage : rien n’est vidé, l’API réessaiera', async () => {
    const s = serveur()
    await lire(s, '/')
    api.statut = 500
    expect((await vider(s)).status).toBe(502)
    expect(vidages).toEqual([])
    expect((await lire(s, '/boutique/alpha')).r.status).toBe(200)
  })

  it('un instantané illisible n’est ni publié ni gardé', async () => {
    const s = serveur()
    await lire(s, '/')
    api.fr = { ...instantane(), donnees: { articles: null } }
    expect((await vider(s)).status).toBe(502)
    expect((await lire(s, '/boutique/alpha')).html).toContain('Pièce alpha')
  })
})

describe('API en panne', () => {
  it('sert la dernière version connue et réessaie en arrière-plan', async () => {
    const s = serveur()
    await lire(s, '/')
    api.statut = 503
    horloge += 10 * 60_000
    const { r, html } = await lire(s, '/boutique/alpha')
    await Promise.all(travaux)
    expect(r.status).toBe(200)
    expect(html).toContain('Pièce alpha')
    expect(api.appels).toBe(2)
  })

  it('sans aucune version connue : 503 lisible, jamais une page vide ni gardée en cache', async () => {
    api.statut = 503
    const { r, html } = await lire(serveur(), '/')
    expect(r.status).toBe(503)
    expect(r.headers.get('retry-after')).toBe('30')
    expect(r.headers.get('cache-control')).toBe('private, no-store')
    expect(html).toContain('Le site revient dans un instant')
  })

  it('sans version connue, sert le contenu de secours livré avec le site, puis le remplace', async () => {
    api.statut = 503
    const s = serveur({ secours: { fr: instantane({ produits: [produit('secours')] }) } })
    const panne = await lire(s, '/boutique/secours')
    expect(panne.r.status).toBe(200)
    expect(panne.html).toContain('Pièce secours')
    // Gardée peu de temps : le retour de l'API doit se voir vite.
    expect(panne.r.headers.get('vercel-cdn-cache-control')).toContain('s-maxage=60,')
    // Jamais écrit dans la mémoire partagée : il y remplacerait une vraie version.
    expect(partage.size).toBe(0)

    api.statut = 200
    await lire(s, '/')
    await Promise.all(travaux)
    const retour = await lire(s, '/boutique/alpha')
    expect(retour.r.status).toBe(200)
    expect(retour.r.headers.get('vercel-cdn-cache-control')).toContain('s-maxage=300,')
  })

  it('une API qui ne répond pas ne fait pas attendre le visiteur quand un secours existe', async () => {
    const s = serveur({
      secours: { fr: instantane({ produits: [produit('secours')] }) },
      appeler: (() => new Promise(() => {})) as typeof fetch,
    })
    expect((await lire(s, '/boutique/secours')).r.status).toBe(200)
  })

  it('une API qui répond à temps passe avant le secours', async () => {
    const s = serveur({
      secours: { fr: instantane({ produits: [produit('secours')] }) },
      attendre: (ms) => new Promise((r) => setTimeout(r, ms)),
    })
    expect((await lire(s, '/boutique/alpha')).r.status).toBe(200)
  })
})
