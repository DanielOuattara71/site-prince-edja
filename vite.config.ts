import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const configSite = JSON.parse(
  readFileSync(fileURLToPath(new URL('./site.config.json', import.meta.url)), 'utf8'),
) as { origine: string; base: string }

export default defineConfig(({ isSsrBuild }) => {
  return {
    // Un seul fichier pour le serveur de pages : démarrage plus rapide, rien à chercher ailleurs.
    ...(isSsrBuild
      ? {
          ssr: { noExternal: true as const },
          build: { copyPublicDir: false },
          define: { 'process.env.NODE_ENV': JSON.stringify('production') },
        }
      : {}),
    plugins: [react(), tailwindcss()],
    base: configSite.base,
    // `PUBLIC_*` est public par définition (LIAISON § C.2) : l'adresse de l'API doit atteindre le
    // navigateur. Vite n'expose sinon que `VITE_*`, et `PUBLIC_API_URL` restait vide (audit V2-01).
    envPrefix: ['VITE_', 'PUBLIC_'],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
