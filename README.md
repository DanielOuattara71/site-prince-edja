# Prince Edja, site officiel

Site vitrine multi-pages : documentaires X'PLORE & Taste & Travel, univers OHENE,
collection TRIBE, journal et presse.

## Stack

Vite + React 19 + TypeScript strict + Tailwind CSS v4 + Motion + React Router v7.
Fontes self-hosted (Anton, Manrope, Fraunces) via Fontsource.

## Commandes

```bash
npm install
npm run dev         # serveur de développement
npm run build       # build production (tsc -b && vite build)
npm run preview     # prévisualiser le build
npm run lint        # oxlint
npm run typecheck   # tsc -b
```

Garde-fou avant chaque étape : `npm run typecheck && npm run lint && npm run build`.

## Modifier le contenu

Tout le contenu vit dans `src/data/*.ts` (typé par `src/types/index.ts`).
Les composants ne contiennent aucun texte en dur.

## Médias

Placeholders SVG dans `public/images/`, à remplacer par les photos/vidéos réelles
d'OHENE Prod (AVIF/WebP recommandé, vidéos mp4 ≤ 3 Mo avec poster).

## Déploiement

**Vercel est le seul hébergement public.** Un push sur `recent` (ou un déclenchement manuel)
contrôle, construit et publie le site et l'admin (`.github/workflows/deploy.yml`).

**Changer de domaine** : modifier `origine` dans `site.config.json`. Adresses canoniques,
partages, `sitemap.xml` et `robots.txt` en découlent au build. Côté API (Render), mettre la même
adresse dans `PUBLIC_SITE_URL`, `ADMIN_URL` et `ALLOWED_ORIGINS`.

Aperçu local avec les règles de Vercel : `node scripts/servir-vercel.mjs` après un build.
