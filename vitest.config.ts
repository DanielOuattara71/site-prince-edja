import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    // Les tests du site seulement : l'admin (`admin/`) a sa propre configuration et ses alias.
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    environment: 'jsdom',
    // Les 5 s par défaut sont dépassées quand la machine construit en parallèle (premier import).
    testTimeout: 15_000,
    environmentOptions: {
      jsdom: {
        pretendToBeVisual: true,
      },
    },
  },
})
