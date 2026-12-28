import { describe, expect, it } from 'vitest'
import {
  cheminDeCible,
  datePartielle,
  versArchive,
  versArticle,
  versCategories,
  versDestinations,
  versDistinction,
  versEpisode,
  versGalerie,
  versJalon,
  versOffre,
  versPageLegale,
  versPartenaire,
  versPresse,
  versProduit,
  versProjet,
  versUnivers,
  versVille,
  type ProduitPublic,
  type ProjetPublic,
} from './adaptateurs'

// Formes relevées sur l'API de développement (contrat 1.5.0 § 18.1), réduites à l'utile.
const image = {
  url: 'https://medias.exemple.test/a.jpg',
  alt: 'Exemple\u00a0: alt',
  largeur: 1600,
  hauteur: 900,
  declinaisons: [],
}

const projet: ProjetPublic = {
  id: 'p1',
  format: 'Série',
  avancement: 'en_preparation',
  annee: null,
  image,
  cible: null,
  template: 'film',
  traduction: {
    slug: 'exemple-une-serie',
    titre: 'Exemple\u00a0: une série',
    accroche: 'Exemple\u00a0: accroche.',
  },
  titre: 'Exemple\u00a0: une série',
  slug: 'exemple-une-serie',
  categorie: { slug: 'film', nom: 'Film' },
}

describe('adaptateurs de la vue publique (S2)', () => {
  it('article publié : date ISO, durée, image', () => {
    expect(
      versArticle({
        id: 'a1',
        slug: 'exemple-a',
        titre: 'Exemple\u00a0: titre',
        extrait: 'Exemple\u00a0: extrait.',
        categorie: 'Voyage',
        image,
        dureeLecture: 4,
        publieLe: '2026-11-08T10:09:21.630Z',
      }),
    ).toMatchObject({
      slug: 'exemple-a',
      statut: 'publié',
      categorie: 'Voyage',
      image: image.url,
      date: '2026-11-08',
      lecture: 4,
    })
  })

  it('épisode : textes de la traduction, guide en adresse', () => {
    const e = versEpisode({
      id: 'e1',
      numero: '01',
      slug: 'exemple-ep',
      titre: 'Exemple\u00a0: épisode',
      image: null,
      guide: { ...image, url: 'https://medias.exemple.test/guide.pdf' },
      traduction: { lieu: 'Exemple\u00a0: lieu', pitch: 'Exemple\u00a0: pitch.' },
    })
    expect(e).toMatchObject({
      slug: 'exemple-ep',
      lieu: 'Exemple\u00a0: lieu',
      pitch: 'Exemple\u00a0: pitch.',
      image: '',
      guide: 'https://medias.exemple.test/guide.pdf',
    })
  })

  it('projet : statut en français, catégorie par son nom, page du template sans lien posé', () => {
    expect(versProjet(projet)).toMatchObject({
      statut: 'en préparation',
      categorie: 'Film',
      accroche: 'Exemple\u00a0: accroche.',
      aFournir: false,
      route: '/xplore',
      pays: [],
    })
    expect(versProjet({ ...projet, template: 'programme' }).route).toBe('/taste-and-travel')
    expect(versProjet({ ...projet, cible: { type: 'page', cle: 'histoires' } }).route).toBe(
      '/histoires',
    )
  })

  it('cibles internes : accueil, ancre, page légale, contenu résolu ou non', () => {
    expect(cheminDeCible({ type: 'page', cle: 'accueil' })).toBe('/')
    expect(cheminDeCible({ type: 'ancre', cle: 'xplore', ancre: 'carte' })).toBe('/xplore#carte')
    expect(cheminDeCible({ type: 'page-legale', cle: 'cgv' })).toBe('/cgv')
    const chemins = { episodes: new Map([['e1', '/xplore/exemple-ep']]) }
    expect(cheminDeCible({ type: 'contenu', ressource: 'episodes', id: 'e1' }, chemins)).toBe(
      '/xplore/exemple-ep',
    )
    expect(
      cheminDeCible({ type: 'contenu', ressource: 'bijoux', id: 'x' }, chemins),
    ).toBeUndefined()
  })

  it('destinations : lien vers l’épisode ; sans coordonnées, hors de la carte', () => {
    const liste = versDestinations(
      [
        {
          id: 'd1',
          slug: 'exemple-abidjan',
          titre: 'Exemple\u00a0: Abidjan',
          latitude: 5.36,
          longitude: -4,
          episodeId: 'e1',
          image: {
            url: 'https://exemple.test/lieu.jpg',
            alt: '',
            largeur: 1,
            hauteur: 1,
            declinaisons: [],
          },
        },
        {
          id: 'd2',
          slug: 'exemple-sans',
          titre: 'Exemple\u00a0: sans',
          latitude: null,
          longitude: null,
        },
      ],
      new Map([['e1', 'exemple-ep']]),
    )
    expect(liste).toEqual([
      {
        slug: 'exemple-abidjan',
        nom: 'Exemple\u00a0: Abidjan',
        lat: 5.36,
        lng: -4,
        episodeSlug: 'exemple-ep',
        guide: undefined,
        image: 'https://exemple.test/lieu.jpg',
        texte: '',
      },
    ])
  })

  it('le texte d’une destination écrit dans l’admin arrive sur le site', () => {
    const [lieu] = versDestinations(
      [
        {
          id: 'd3',
          slug: 'exemple-man',
          titre: 'Exemple\u00a0: Man',
          latitude: 7.41,
          longitude: -7.55,
          traduction: { nom: 'Exemple\u00a0: Man', texte: 'Les dents de la montagne.' },
        },
      ],
      new Map(),
    )
    expect(lieu?.texte).toBe('Les dents de la montagne.')
  })

  it('la citation et le logo d’une parution arrivent sur le site', () => {
    const parution = versPresse({
      id: 'r9',
      source: 'Exemple',
      titre: 'Exemple',
      avatar: { ...image, url: 'https://exemple.test/logo.png' },
      traduction: { titre: 'Exemple', citation: 'Il filme comme on écoute.' },
    } as Parameters<typeof versPresse>[0])
    expect(parution.citation).toBe('Il filme comme on écoute.')
    expect(parution.avatar).toBe('https://exemple.test/logo.png')
  })

  it('la saison d’un projet arrive sur le site', () => {
    const projet = versProjet({
      id: 'p9',
      slug: 'exemple',
      titre: 'Exemple',
      format: 'Série',
      avancement: 'disponible',
      saison: 'Saison 2',
    } as Parameters<typeof versProjet>[0])
    expect(projet.saison).toBe('Saison 2')
  })

  it('dates partielles du contrat', () => {
    expect(datePartielle('2024')).toBe('2024')
    expect(datePartielle('2025-03')).toBe('mars 2025')
    expect(datePartielle('2025-08-01')).toBe('01 août 2025')
    expect(datePartielle(null)).toBe('')
  })

  it('presse, distinction, jalon, partenaire, offre', () => {
    expect(
      versPresse({
        id: 'r1',
        source: 'Exemple\u00a0: journal',
        datePublication: '2025-03',
        lien: 'https://exemple.test/a',
        titre: 'Exemple\u00a0: portrait',
        traduction: { resume: 'Exemple\u00a0: résumé.' },
      }),
    ).toEqual({
      source: 'Exemple\u00a0: journal',
      date: 'mars 2025',
      titre: 'Exemple\u00a0: portrait',
      resume: 'Exemple\u00a0: résumé.',
      url: 'https://exemple.test/a',
      aLaUne: false,
      citation: '',
      avatar: '',
    })
    expect(
      versDistinction({
        id: 'x1',
        annee: '2024',
        organisme: null,
        lien: null,
        image: null,
        titre: 'Exemple\u00a0: prix',
        traduction: { description: null },
      }),
    ).toMatchObject({
      annee: '2024',
      delivreePar: undefined,
      description: '',
      image: '',
      url: undefined,
    })
    expect(
      versJalon({ id: 'j1', periode: '2019', titre: 'Exemple\u00a0: jalon', traduction: {} }),
    ).toEqual({
      periode: '2019',
      titre: 'Exemple\u00a0: jalon',
      description: '',
    })
    expect(versPartenaire({ id: 'pa', titre: 'Exemple\u00a0: partenaire', logo: null })).toEqual({
      nom: 'Exemple\u00a0: partenaire',
    })
    expect(
      versPartenaire({ id: 'pa', titre: '', traduction: { nom: 'Exemple\u00a0: nom' }, logo: image }),
    ).toEqual({
      nom: 'Exemple\u00a0: nom',
      logo: image.url,
    })
    expect(versOffre({ id: 'o1', titre: 'Exemple\u00a0: offre', traduction: { texte: null } })).toEqual({
      titre: 'Exemple\u00a0: offre',
      texte: '',
    })
  })

  it('catégories : famille posée, toutes visibles', () => {
    expect(
      versCategories('produit', [{ slug: 'b', nom: 'Bijoux & accessoires', compte: 2 }]),
    ).toEqual([{ famille: 'produit', nom: 'Bijoux & accessoires', visible: true }])
  })

  it('produit : variantes en matières et tailles, prix seulement s’il est confirmé', () => {
    const variante = {
      libelle: null,
      matiere: null,
      taille: null,
      prix: 25000,
      ancienPrix: null,
      disponible: true,
    }
    const produit: ProduitPublic = {
      type: 'bijou',
      slug: 'exemple-pendentif',
      nom: 'Exemple\u00a0: pendentif',
      reference: '01',
      image,
      categorie: { slug: 'b', nom: 'Bijoux & accessoires' },
      varianteIds: ['v-1', 'v-2'],
      prixAffiche: 25000,
      prixConfirme: true,
      ancienPrix: null,
      disponible: true,
      histoire: 'Exemple\u00a0: histoire.',
      culture: null,
      galerie: [image],
      variantes: [
        { ...variante, id: 'v-1', matiere: 'Laiton' },
        { ...variante, id: 'v-2', matiere: 'Laiton', taille: 'M' },
      ],
      createur: { nom: 'Exemple\u00a0: atelier', pays: null, ville: null, bio: null },
    }
    expect(versProduit(produit)).toMatchObject({
      numero: '01',
      culture: '',
      commerce: {
        prix: 25000,
        varianteIds: ['v-1', 'v-2'],
        matieres: ['Laiton'],
        tailles: ['M'],
        galerie: [image.url],
        categorie: 'Bijoux & accessoires',
        createur: { nom: 'Exemple\u00a0: atelier', bio: '' },
      },
    })
    expect(versProduit({ ...produit, prixConfirme: false }).commerce?.prix).toBeNull()
  })
})

describe('villes, archive, univers, galerie, pages légales (S2, lot 2)', () => {
  it('ville : nom/intention de la traduction, image publique', () => {
    expect(
      versVille({
        id: 'v1',
        image,
        traduction: { nom: 'Exemple\u00a0: Conakry', intention: 'Exemple\u00a0: intention.' },
      }),
    ).toMatchObject({
      nom: 'Exemple\u00a0: Conakry',
      intention: 'Exemple\u00a0: intention.',
      image: image.url,
      tags: { format: 'destination', projet: 'TASTE_TRAVEL' },
    })
  })

  it('archive : fiabilite normalisée, sources conservées, texte vide tant que non rempli', () => {
    expect(
      versArchive({
        id: 'a1',
        slug: 'exemple-marche',
        categorie: 'Marché',
        fiabilite: 'memoire_orale',
        epoque: '1970',
        sources: [
          { libelle: 'Exemple\u00a0: source orale', url: null, type: 'orale' },
          { libelle: 'Exemple\u00a0: source écrite', url: 'https://exemple.test', type: 'ecrite' },
        ],
        traduction: { titre: 'Exemple\u00a0: marché de Grand-Bassam', texte: 'Exemple\u00a0: texte.' },
      }),
    ).toMatchObject({
      slug: 'exemple-marche',
      titre: 'Exemple\u00a0: marché de Grand-Bassam',
      categorie: 'Marché',
      texte: 'Exemple\u00a0: texte.',
      fiabilite: 'memoire orale',
      epoque: '1970',
      sources: ['Exemple\u00a0: source orale', 'Exemple\u00a0: source écrite'],
    })
    expect(
      versArchive({
        id: 'a2',
        slug: 'x',
        categorie: 'x',
        fiabilite: null,
        epoque: null,
        sources: [],
      }),
    ).toMatchObject({ sources: [], fiabilite: undefined })
  })

  it('univers : numéro, titre, destination (page fixe) saut si brisée', () => {
    expect(
      versUnivers({
        id: 'u1',
        numero: '02',
        cible: { type: 'page', cle: 'xplore' },
        traduction: { nom: 'Exemple\u00a0: explorateur', pitch: 'Exemple\u00a0: pitch.' },
      }),
    ).toMatchObject({ numero: '02', nom: 'Exemple\u00a0: explorateur', to: '/xplore' })
    expect(
      versUnivers({ id: 'u2', numero: '01', cible: null, traduction: { nom: 'Exemple\u00a0: griot' } })
        .to,
    ).toBeUndefined()
  })

  it('galerie : sans destination, l’image n’est pas un lien (elle menait à l’accueil)', () => {
    const photo = {
      id: 'g2',
      emplacement: 'accueil' as const,
      image,
      cible: null,
      lienExterne: null,
      ratio: '4/3' as const,
    }
    expect(versGalerie({ ...photo, traduction: { titre: 'Exemple' } }).to).toBeUndefined()
    // Reprise du premier import : le chemin de la page avait été rangé dans la légende.
    expect(versGalerie({ ...photo, traduction: { legende: '/xplore/le-dernier' } })).toMatchObject({
      to: '/xplore/le-dernier',
    })
    for (const legende of ['Une vraie légende', '//exemple.test', '/a b', 'https://exemple.test'])
      expect(versGalerie({ ...photo, traduction: { legende } }).to).toBeUndefined()
  })

  it('galerie : image publique, ratio relayée, lien externe marqué', () => {
    expect(
      versGalerie({
        id: 'g1',
        emplacement: 'accueil',
        image,
        lienExterne: 'https://exemple.test',
        cible: null,
        ratio: '4/3',
        parallaxe: 5,
        ordre: 1,
        traduction: { etiquette: 'Bouaké' },
      }),
    ).toMatchObject({
      src: image.url,
      alt: image.alt,
      ratio: '4/3',
      speed: 5,
      to: 'https://exemple.test',
      label: 'Bouaké',
      external: true,
    })
  })

  it('page légale : chemin, famille, titre ; sections laissées vides', () => {
    expect(
      versPageLegale({
        id: 'pl1',
        cle: 'confidentialite',
        traduction: { titre: 'Exemple\u00a0: confidentialité', resume: 'Exemple\u00a0: resume.' },
      }),
    ).toMatchObject({
      chemin: '/confidentialite',
      famille: 'Informations légales',
      titre: { fr: 'Exemple\u00a0: confidentialité' },
      resume: { fr: 'Exemple\u00a0: resume.' },
      sections: [],
    })
  })
})
