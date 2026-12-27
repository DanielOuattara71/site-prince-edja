# AGENTS.md — Prince Edja

## Stack
Vite 8 + React 19 + TypeScript ~6.0 (strict) + Tailwind CSS v4 (`@tailwindcss/vite`) + Motion (`motion/react`) + React Router 7. Fonts via `@fontsource`, importées en tête de `src/styles/globals.css` (pas dans `main.tsx`). Package manager : **npm**.

## Commands
```bash
npm run dev          # vite dev server
npm run build        # tsc -b && contraste && vite build  (typecheck is part of build) + serveur de pages (vite --ssr) ; sans API : pages prérendues (scripts/prerender.mjs)
npm run preview      # preview dist/
npm run lint         # oxlint (not eslint)
npm run typecheck    # tsc -b (project references) — retour rapide
npm run contraste    # ratios WCAG des couples palette (échoue le build si sous le seuil)
npm run images       # convertit les PNG lourds d'un dossier en JPEG/WebP + maj des refs
npm run test         # vitest run — tests de la logique pure (routage)
```
Ordre de vérification : `npm run typecheck && npm run lint && npm run test && npm run build`.
Construction en mode API (celle de Vercel) : `PUBLIC_API_URL=… PUBLIC_DATA_SOURCE=api npm run build`. Elle ne contient aucune donnée.
Aperçu local fidèle à Vercel (redirections, réécritures, vraie 404) : `PUBLIC_API_URL=… SITE_PURGE_SECRET=… ORIGINE=http://127.0.0.1:4174 node scripts/servir-vercel.mjs` (pas `vite preview`) : il imite aussi le CDN (durées, étiquettes, copies périmées).
Aucun pre-commit hook.

## CI & branches
- **Un seul workflow**, `.github/workflows/deploy.yml` : push sur **`recent`** uniquement (+ `workflow_dispatch`) → lint, types, tests, puis **Vercel, seul hébergement public**. GitHub Pages n'est plus déployé.
- `recent` et `new` pointent aujourd'hui au même commit (`aa1cb2c`), 1 devant `origin/recent`. **Un push sur `new` ne déploie rien.** Vérifier `git rev-list --left-right --count origin/recent...HEAD` avant de conclure qu'une poussée déploie.
- **Domaine et chemin de base : `site.config.json`, seul endroit à modifier** (lu par `vite.config.ts`, `src/lib/origine.ts`). `sitemap.xml` vient du serveur de pages, `robots.txt` du build : ne pas les recréer dans `public/`.
- `vercel.json` : `/admin/api/*` va à l'API, `/admin/*` à l'admin, tout le reste à la fonction `api/site.js`. Une nouvelle route de `src/App.tsx` n'y demande rien. Un fichier de `dist/` passe avant la fonction : **jamais de `dist/index.html` en mode API**. La politique de sécurité (CSP) refuse tout script en ligne ; un nouveau service externe s'y ajoute.

## TypeScript
- `tsconfig.json` est référence seule → `tsconfig.app.json` (`src/`) + `tsconfig.node.json` (`vite.config.ts`).
- `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `allowImportingTsExtensions`, `moduleDetection: force`, `noFallthroughCasesInSwitch`. Variable ou paramètre inutilisé = échec ; `import type` obligatoire pour les types.
- Alias `@/*` → `src/*` (`vite.config.ts:12` + `tsconfig.app.json:12`). Toujours `@/` pour `src/`.
- ⚠️ `npx tsc --noEmit` ne vérifie **rien** ici : `tsconfig.json` est en `files: []` (mode project references). Utiliser `npm run typecheck`.

## Architecture
- Entrée : `src/main.tsx` → `src/App.tsx`. `BrowserRouter basename={import.meta.env.BASE_URL}`. Home eager, tout le reste `lazy()`.
- **Routes publiques** (`src/App.tsx:105-198`) : `/`, `/a-propos`, `/a-propos/influence`, `/histoires`, `/xplore`, `/xplore/:slug`, `/taste-and-travel`, `/boutique`, `/boutique/:objet`, `/journal`, `/journal/:slug`, `/presse`, `/contact`, `/travailler-ensemble`, 5 pages légales, `*`. Les routes `/admin` sont hors `SiteLayout`.
- **La navigation a une source unique** : `src/data/navigation.ts`. Header, overlay, footer, recherche et fil d'Ariane lisent tous ce fichier. Ajouter une entrée la fait apparaître partout. Ne jamais écrire un lien de nav en dur dans un composant.
- **i18n** : `src/i18n/contexteLangue.ts` (contexte + `useLangue`), `src/i18n/FournisseurLangue.tsx` (provider), `src/i18n/dictionnaire.ts` (FR/EN, chrome uniquement). Les libellés bilingues sont des objets `{ fr, en }` résolus par `l()`. **Le contenu éditorial n'est pas traduit** — pas de pendant anglais à ce jour. Séparer le contexte du fournisseur : export autre chose qu'un composant dans un `.tsx` déclenche `react/only-export-components` et casse le fast refresh.
- **Recherche** : `src/lib/recherche.ts` (index maison, sans dépendance) + `src/components/layout/RechercheGlobale.tsx` (déclencheur + Cmd/Ctrl+K) qui charge en `lazy` `PanneauRecherche.tsx` (combobox accessible). `rechercher(requete, index)` prend l'index en paramètre : c'est le point de remplacement par un backend.
- `useSeo` (`src/hooks/useSeo.ts`) est le seul point d'écriture des balises côté navigateur ; `src/serveur/entete.ts` les écrit dans le HTML (`title`, `description`, `og:*` absolus, canonical sans ancre, `robots` via `indexable`). `useJsonLd` est séparé : cycle de vie différent.
- Aides : `src/lib/cn.ts` (clsx + tailwind-merge), `src/lib/format.ts` (`formatFCFA` est **le** seul endroit qui formate un montant), `src/lib/motion.ts` (`DUR`, `EASE_EXPO`, `EASE_QUART`, `fadeUp`, `staggerContainer`).
- **Rideau entre les pages** (`src/components/motion/Rideau.tsx`, réglages `RIDEAU` dans `src/lib/motion.ts`) : il monte du bas, écrit PRINCE EDJA, sort par le haut, en 1,1 s (0,9 s sur téléphone). Même fond que l'écran de chargement (`night-900`), lettres crème, point ocre, jamais d'ocre en fond (choix du client). Une ligne ocre de 2 px souligne son bord sur les trajets marqués `ligne`, quand la page qui arrive commence trop sombre pour qu'on le voie. **Il n'apparaît que sur les trajets listés dans `src/lib/trajets-rideau.ts`** (choix du client du 27/12/2026) : accueil ↔ boutique, et clic sur une carte bijou, épisode ou article. Une carte se déclare par `state={depuisCarte('bijou')}` (ou la prop `carte` de `Button`). Partout ailleurs, le fondu d'`AnimatedOutlet`. Rien si les animations sont réduites. Il ne s'ouvre que sur une page montée et ses deux premières images prêtes, 2,5 s au plus. Une page nouvelle s'ajoute avec `pageALaDemande` **et** dans la table `PAGES` d'`App.tsx` : sans cela, React la garde 300 ms de plus derrière le rideau.
- **Boutique et fiche bijou, modèle de la maquette du client** (27/12/2026) : **un seul titre géant par page**, `TitrePlein` (EDJA SHOP, ou le nom de la pièce). Il remplit sa colonne grâce à `largeurTitre` (`src/lib/titre-plein.ts`, largeurs mesurées dans Anton : à refaire si la police change), ses lettres montent, sa ligne se trace. Marges `marge-large`, fond `sand-50`. La grille du catalogue vient de `placesMagazine` (`src/lib/magazine.ts`) : 4 moyennes, 2 petites et 1 grande, 1 grande et 2 petites ; une rangée incomplète reste en moyenne. Images dans `Devoile` (de gauche à droite), rond `data-rond="Voir la pièce"` (`Rond`, « Lire » sur les cartes d'articles) sur l'image seulement, jamais dans une zone `data-curseur`. `VisuelPiece` affiche la photo, ou un motif avec « Photo à venir » tant que la photo est provisoire. Sur la fiche, une ligne de détail n'apparaît que si elle est remplie.
- **Écran de chargement** : premier chargement de l'onglet seulement, le logo ne le rejoue pas. Il garde sa sortie d'origine, sans rideau. Ses mots se croisent dans une même cellule de grille : avec `mode="wait"`, deux mots sur trois ne s'affichaient jamais.
- **Arrivée sur une page** : `src/hooks/useArriveePage.ts` place la page quand elle est montée (haut de page, ancre, ou position quittée au retour). `ScrollToTop` ne sert plus qu'aux ancres de la page affichée.
- **Thème de la barre** : `Section tone="dark"` pose `data-theme-bare` ; `useThemeBare` (`src/hooks/useThemeBare.ts`) observe ce qui passe sous l'en-tête. `isDarkTop` ne sert plus que d'amorce à la première frame. Un nouvel héros sombre se déclare donc tout seul — ne jamais revenir à une liste de routes tenue à la main.
- **Curseur Gye Nyame opt-in** : l'effet (et `cursor: none`) ne se lève que dans une zone `data-curseur` (galeries, lookbook, lightbox). Pas de `data-curseur` ailleurs : le curseur natif doit rester seul.
- ⚠️ `cn()` étend `tailwind-merge` pour que les huit tokens de taille (`text-caption`, `text-heading-sm`…) restent du `font-size`. Sans cette extension, une taille écrasait la `text-{couleur}` présente dans le même `cn()`, et le héritage de couleur rendait le texte invisible.
- Un fichier de `public/` s'écrit **toujours** `` `${import.meta.env.BASE_URL}chemin` `` : la base vient de `site.config.json`. Aucun `/images/` en dur dans `src/`. Dans `index.html`, Vite préfixe seul — ne pas toucher.
- **Échelle z-index** (pas de valeurs à côté) : `0` filigranes · `10` pastilles sur image · `20` contrôles d'un module · `30` aperçu flottant · `40` overlay de navigation · `50` barre fixe · `60` bouton flottant de demande · `70` recherche, loader et rideau · `80` modales (lightbox, panneau de demande, lien d'évitement) · `9999` curseur. Deux surfaces au même niveau étaient départagées par l'ordre du DOM : c'est ce que cette échelle remplace.

## Contenu (data-driven)
`src/data/content.ts` (UNIVERS, EPISODES, TRAVEL_CITIES, BIJOUX, ARTICLES, PRESS, MILESTONES, CONTACT_MOTIFS), `site.ts`, `gallery.ts`, `distinctions.ts`, typés par `src/types/index.ts`, **lus par `src/acces/`** (jamais importés directement par une page). Aucun texte en dur dans un composant.
`Tags` (`src/types/index.ts`) est le vocabulaire commun : `pays`, `ville`, `theme`, `annee`, `format`, `projet`. Les champs incertains restent **vides** — `BIJOUX` n'a volontairement ni `pays` ni `theme`, car aucune source n'indique la provenance d'une pièce.

## Direction artistique
- **Trois familles typographiques, pas quatre** : Anton (`--font-display`), Fraunces (`--font-quote`), Manrope (`--font-sans`). Aucune mono sur cette branche.
- Échelle typographique = 8 tokens (`display-xl`, `display-lg`, `heading-md`, `heading-sm`, `body-lg`, `body`, `caption`, `button`). `text-body-sm` et `text-heading-xs` **n'existent pas** : aucune règle émise, la taille retombe sur l'héritée, et le build ne dit rien.
- Palette : **trois couleurs**. Fond `sand` ivoire (`50`/`100`/`150`/`200`/`300`), encre `ink-*` (`900` titre, `700` corps, `500` muet — `500` = `#72634f`, le pas le plus clair qui tienne 4.5:1 sur tous les sables) et son pendant sombre `night-900`/`night-800` + `cream-100`. **Un seul accent : `clay-*`** (`500` aplats, `600` texte et filets, `700` survol).
- **Le vert est la famille de marque, pas un second accent** : `forest-*` pour les surfaces sombres de marque (hero boutique, CTA, blocs), `leaf-600` pour le texte et les filets sur ivoire (6.3:1 mini), `sage-*` pour les étiquettes (toujours avec `text-ink-700`). Règle dure : **jamais de vert en texte ou en puce sur fond nuit** (2.5:1) — là-bas c'est crème et or. `gold-400` est un **matériau** : filets, puces, halos — jamais en texte sur fond clair (1.9:1). `promo-500` (`#d0021b`) n'existe que pour le prix soldé.
- L'anneau `:focus-visible` (`globals.css`) lit `var(--color-accent)` (= `clay-600`) et reste en terracotta même sur les surfaces de marque : c'est la seule teinte qui tienne 3:1 sur ivoire, sur nuit et sur forêt. Ne pas le surcharger localement.
- Rayons : **aucun token `--radius-*` n'existe ici.** Utiliser `rounded-full`, `rounded-xl`, `rounded-md`. `rounded-soft`, `rounded-sharp`, `rounded-pill`, `2xl`, `3xl`, `lg`, `sm` ne génèrent aucune règle ou sortent de l'échelle — les deux premiers classes fantômes ont été éradiquées de `PanneauRecherche`, ne pas les y remettre.
- Rythme : un seul padding de héros (`pt-32 pb-20 lg:pt-44 lg:pb-28`), `section-y` pour les sections de contenu, deux largeurs de conteneur (`max-w-7xl` grilles, `max-w-3xl` lecture). Écarts verticaux : `mt-16` bloc voisin, `mt-20` nouveau groupe, `mt-24` césure majeure.
- Motion : `--d-fast` 250 ms, `--d-base` 450 ms, `--d-reveal` 750 ms. `prefers-reduced-motion` coupe boucles et parallaxes, pose les révélations d'emblée. Le grain est une texture statique : il reste.
- 16 utilitaires maison en racine de `globals.css` (`label-caps`, `section-y`, `grain`, overlays…). `@utility` ne peut **pas** être imbriqué dans Tailwind v4 : un `@utility` mal fermé casse le build entier.
- **Trame de tissage** (`motif-tisse`) : inspiration formelle du tissage ouest-africain, **sans aucun symbole nommé** — un motif porteur de sens ne devient pas une texture. Réservée aux surfaces de marque de la boutique (`forest-950`, `night-900`) : héros, `ColonneMots`, lightbox. Jamais sur sable (tache), jamais sur une photo de pièce. Opacité 5 % et `z-index: 0` : le `::after` est positionné, il passe donc **au-dessus** de tout contenu sans `z-index` — les surfaces qui l'acceptent posent `relative z-10` sur leur contenu.
- **Motifs africains fournis** (`src/components/motifs/AfricanPattern.tsx`) : les six SVG de `src/assets/motifs/` sont importés en `?raw`, nettoyés au chargement (déclaration XML, titres et descriptions retirés, trait et aplat passés en `currentColor`), puis rendus en ligne. Cinq sont des dessins linéaires carrés ; `cauri-africain` est une silhouette pleine au format paysage, utilisée comme **sceau** (À propos, engagements) et non dans le ruban. Le composant est décoratif par défaut (`absolute`, `pointer-events-none`, `aria-hidden`) et prend `motif`, `couleur`, `opacite` — 0,04–0,10 en fond, ~0,18 pour un accent derrière la mascotte. Les fichiers restent la source unique : on ne redessine pas un motif à la main. Tout calque décoratif passe **derrière** le contenu : `isolate` + `-z-10` sur la section, ou `relative z-10` sur le contenu ; dans une carte déjà isolée (`grain`), `-z-10` suffit.
- **Ruban de motifs** (`src/components/motifs/AfricanPatternRibbon.tsx`) : une tuile SVG compose les cinq motifs (échelle, rotation de la spirale, accent ochre sur le motif symétrique), encodée en data URI et répétée en CSS (`background-repeat: repeat-x`, `background-size: auto 100%`). `tone="light|dark"` pour l'ivoire ou la nuit/forêt. Hauteur 56 px desktop, 44 px mobile avec une tuile simplifiée à quatre motifs (le bloc tissé, trop fin à cette échelle, est réservé au desktop). Aucun DOM dupliqué, aucun débordement, aucun élément focusable. Placé sur l'accueil (sous le bandeau nom), À propos (avant le parcours) et la boutique (sous le hero) — volontairement pas sur toutes les pages.
- **Carte du parcours** (`/xplore`, section « La carte ») : `CarteParcours` pilote **Leaflet à la main** (`useRef` + `useEffect`), sans wrapper React — la carte est initialisée une fois, redessinée quand les étapes changent, détruite par `map.remove()` au démontage. Chargée en `lazy()` : Leaflet ne pèse que sur cette page.
  - **Fond vectoriel, pas de tuiles.** Ni OpenStreetMap ni CARTO ne fournissent de tuiles `@2x` gratuites (400 chez l'une, 256 px chez l'autre) : sur écran retina, une tuile pique du flou dès qu'on zoome. La Côte d'Ivoire est donc **tracée en vecteur** depuis `src/data/geo/cote-ivoire.json` (Natural Earth 10m, domaine public, arrondi à 3 décimales) : net à tout zoom, 23 Ko, et **zéro dépendance réseau**. L'attribution « Frontières © Natural Earth » doit rester affichée.
  - **Toutes les étapes sont à l'ouest** : la frontière orientale du pays s'arrête à 2,5 °O, et Adiaké, la plus orientale, est à 3,3 °O. Une ancienne convention « positif = ouest » l'avait placée de l'autre côté du méridien — donc hors du pays.
  - **Le tracé n'est pas la route parcourue.** Sans traces GPS, OSRM calcule la route la plus courte entre deux étapes : reconstruction, pas preuve. L'interface le dit, et si OSRM tombe chaque segment retombe sur la ligne droite (`src/lib/routage.ts`).
  - Zoom molette volontairement désactivé (une carte qui capte le scroll enferme le visiteur) ; `maxBounds` sur le pays + 2° de marge ; zoom buttooir à 7 pour qu'on voie la Côte d'Ivoire, pas seulement la côte.
- ⚠️ **Trois pièges qui vident une carte sans écrire la moindre erreur dans la console** :
  1. `var(--color-*)` ne se résout pas dans un **attribut** SVG. Leaflet l'écrit tel quel dans `stroke=`/`fill=` : la ligne reste invisible. Passer par les valeurs hex des tokens, à garder synchrones avec `globals.css`.
  2. OSRM renvoie du GeoJSON, donc `[lng, lat]` ; Leaflet attend `[lat, lng]`. Sans inversion, chaque tracé se plaque à `M0 0`.
  3. `StrictMode` est actif (`main.tsx`) : deux effets séparés — initialisation en `useRef`, destruction à part — laissent une carte déjà détruite au second montage. Tout est créé et retiré dans **un seul** `useEffect`.
- ⚠️ Une valeur arbitraire contenant des virgules (`h-[clamp(...)]`) n'est pas générée par Tailwind : le cadre mesurait 0 px de haut. La hauteur de la carte passe par la classe maison `.cadre-carte`.

## Lint / Format
- **oxlint**, plugins `react` + `typescript` + `oxc`. `react/rules-of-hooks: error`, `react/only-export-components: warn (allowConstantExport)`.
- `.oxlintrc.json` ignore `admin/**` : l'admin a son propre lint (`npm run lint` **dans `admin/`**, aucun avertissement toléré).
- Prettier (`printWidth: 100`, `singleQuote: true`, `trailingComma: all`) — pas de script npm.
- Le repo utilise le pattern « ajustement d'état pendant le rendu » (`if (precedent !== actuel) setEtat(...)`) plutôt qu'un `useEffect` de remise à zéro. Un effet de reset déclenche `react(set-state-in-effect)` et un rendu visible.

## Env & assets
- `VITE_WEB3FORMS_ACCESS_KEY` (formulaire de contact, en attendant `POST /public/api/v1/contact`). Plus aucune variable `VITE_ADMIN_*` : l'ancien admin est supprimé.
- `.env` / `.env.local` sont gitignorés.
- Images de remplacement dans `public/images/`, générées par `scripts/placeholders.mjs`. Les médias de contenu sont dans Cloudinary. **`sharp` est une devDependency** depuis l'optimisation (88 Mo → 6,6 Mo) : les photos livrées en PNG de plusieurs Mo doivent passer par `npm run images <dossier>`.
- Les PNG ne servent plus qu'à ce qui a besoin de transparence (logo, curseur) ; le contenu est en JPEG, avec deux largeurs pour le hero (`SITE.heroSrcSet`).

## Administration et back end
- **Une seule surface d'admin** : `admin/`, projet npm autonome (React, Vite, TanStack Query, MSW en développement), port 5180. Les trois anciennes surfaces (`/admin` intégré, Decap CMS, `admin-custom/`) sont supprimées. Décisions : `admin/docs/DECISIONS.md`.
- **`docs/CONTRAT-API.md` fait foi** entre l'admin et le back end (`prince-edja-api`, dépôt séparé : il existe en local — `/home/ouattara_nadin/projets/prince-edja-api` — mais n'est pas en ligne ; l'agent y travaille sur autorisation du client du 07/11/2026). **Version 1.28.0 arrêtée** ; sa copie dans `prince-edja-api/docs/contrat/` doit rester identique (test du back end). Aucun code ne précède la version du contrat qui le décrit.
- **Test de contrat de l'admin** : `admin/src/api/contrat-reel.test.ts` lance le client de l'admin contre l'API de développement (`API_REELLE=1`, `VITE_API_URL`, `ADMIN_EMAIL`, `ADMIN_MOT_DE_PASSE` dans l'environnement). Ignoré sinon. 39 sur 39 au 07/11/2026.
- Sources (analyse conceptuelle, plan, actions de l'admin, workflow) : `docs/SOURCES-DE-REFERENCE.md` — elles vivent **hors du dépôt**. Ordre de développement : `docs/PLAN-DE-LANCEMENT.md`.
- **Publier sans reconstruire (27/12/2026, contrat §§ 42 à 45)**. Trajet d'une publication : l'API écrit en base, puis appelle `POST /vider-cache` (5 essais, journal) ; la page suivante est rendue avec les nouvelles données.
  - **Une seule source** : `GET /public/api/v1/instantane`, appliqué par `src/acces/source.ts` (`appliquerInstantane`). Sans `PUBLIC_DATA_SOURCE=api` : données de départ de `src/data/`.
  - `src/acces/*` exporte des **valeurs vivantes** (`export let` recalculées par `surDonnees`). Les lire **pendant le rendu**, jamais dans une constante de module : elle resterait figée. Aucun hook de données dans les pages. Une règle oxlint refuse tout `@/data/*` hors de `src/acces/` et `src/data/`.
  - `src/serveur/site.ts` : le serveur de pages (cache étiqueté, vraie 404, redirections 308, plan du site, dernière version connue si l'API tombe). `api/site.js` ne fait que le brancher sur Vercel. Panier, commande et newsletter ne sont jamais mis en cache.
  - Navigateur : `src/api/rafraichissement.ts` relit `/donnees.json` au changement de page, au retour sur l'onglet et toutes les 30 s ; `src/api/commerceFrais.ts` relit prix et stock sur la fiche et au panier.
  - `src/acces/adaptateurs.ts` convertit la forme publique de l'API vers celle du site. Un champ que l'API ne fournit pas reste **vide**, jamais comblé.
- **Médias** : `src/lib/images.ts` est le seul endroit qui construit une adresse Cloudinary (tailles, cadrage, vidéo, images du design). `<img>` d'un contenu = `ImageSite` ou `LazyImage` (espace réservé si le fichier manque).
- **Achat** : `ACHAT_ACTIF` suit `reglages.achatOuvert` (réglage de l'admin **et** `VENTE_EN_LIGNE` du serveur). `boutiqueEnLigne` seul n'affiche que les prix. Il faut aussi **une zone de livraison** (`ZONES_LIVRAISON`, saisie dans Réglages › Livraison) et des **CGV publiées** ; les frais sont calculés par le serveur (contrat 1.28.0 § 47). Plusieurs variantes : la fiche fait choisir, `prixVariante` donne le prix de chacune. Le suivi d'une commande passe par `?jeton=`, jamais par l'e-mail (contrat § 46).

## Gotchas
- **Ordre des listes** (`src/acces/ordre.ts`) : l'API publique classe par date de modification. Le site trie projets, offres, villes, piliers, presse, parcours et distinctions selon l'ordre de l'admin (`parOrdre`), l'archive par ordre alphabétique (elle n'a pas d'ordre dans l'admin), les films et les étapes de la carte selon leur numéro (`parNumero`). Le numéro affiché sur la carte est celui du film.
- **Taste & Travel, « Le film »** (choix du client, 27/12/2026) : `EcranCinema` (seul moment fort, `.projection` dans `globals.css`), un `Acte` par ville de l'admin, puis le générique. `imageDuSujet` (`photos-provisoires.ts`) écarte, pour les projets, villes, distinctions et l'archive, les visuels d'attente et les photos d'un autre lieu ; une vraie photo envoyée dans l'admin s'affiche d'elle-même. Seul endroit où `gold-400` sert de fond (texte `ink-900`).
- **Contenu sans image** : `TuileAVenir` (motif de la maison + mention), jamais une photo sans rapport. `visuelDuProjet` (`src/acces/projets.ts`) donne l'affiche d'un projet : celle de l'admin, sinon une vraie image de la série, sinon rien.
- **Titres venus de l'admin dans une colonne** : `TitreAjuste` rétrécit le titre au lieu de le laisser sortir. Un titre sur deux lignes avec un « Ç » prend `.titre-cedille`.
- **Presse** : l'article en avant est celui coché « à la une » dans l'admin, sinon le premier. **Audience** : une ligne = chiffre géant, plusieurs = tableau sans colonne vide.
- **Sans JavaScript** : le `<noscript>` d'`index.html` masque l'écran de chargement (`data-chargement`) et rend visibles les contenus animés.
- **Fenêtre d'inscription** : après une minute, jamais sur `/commande…`, ni pendant une saisie ou par-dessus une autre fenêtre.
- **Photos provisoires** : `src/acces/photos-provisoires.ts` liste les photos de banque d'images à ne jamais montrer comme des pièces. À supprimer quand les vraies photos sont dans l'admin.
- `Eyebrow` (`src/components/ui/Eyebrow.tsx`) est le marqueur de section de cette branche, avec `tone` et, pour un identifiant de contenu (épisode, objet), `num`. La numérotation des sections et son tiret ont été retirés.
- `StatItem` (`src/components/ui/StatItem.tsx`) est **thémé clair** (`text-ink-900`) et prend `value`/`suffix`/`label` en props, pas un objet. Ne pas l'utiliser sur un fond `night-*`.
- `ParallaxImage` n'a pas de prop `speed` : l'amplitude se règle par `range` (pourcentage). `priority` force le chargement immédiat.
- `LazyImage` rend une `<figure>` avec `aspect-ratio` : pas besoin de wrapper.
- Sous WSL, les assets touchés depuis Windows basculent en `100755`. `git config core.fileMode false` est déjà posé ici ; sans lui, un commit embarque des dizaines de changements de permission.
- `src/components/brand/Embleme.tsx` est **exporté mais importé nulle part** : le loader utilise `MaskEmblem`, l'onglet le favicon. Brique morte à supprimer ou à brancher dans le header.
- `dist/` est la sortie de build (gitignorée).
