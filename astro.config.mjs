import process from 'node:process'
import { defineConfig } from 'astro/config'
import node from '@astrojs/node'
import svelte from '@astrojs/svelte'
import { AstroPWAIntegration } from '@vite-pwa/astro'

// Astro loads `.env` into `import.meta.env`, not `process.env`. Load it here so
// server-side code that reads `process.env` (auth config, database, storage)
// sees the same values in dev, build, and the standalone server. Existing
// environment variables take precedence, and a missing `.env` (e.g. Docker)
// is ignored.
try {
  process.loadEnvFile()
} catch {
  // `.env` may not exist in production where variables are injected directly.
}

const siteUrl = process.env.PUBLIC_SITE_URL ?? 'http://localhost:4321'

export default defineConfig({
  site: siteUrl,
  output: 'server',
  build: {
    inlineStylesheets: 'never',
  },
  adapter: node({ mode: 'standalone' }),
  integrations: [
    svelte(),
    AstroPWAIntegration({
      registerType: 'autoUpdate',
      strategies: 'buildSW',
      manifest: {
        name: 'Documovia',
        short_name: 'Documovia',
        description: 'Documentos sin límites',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        background_color: '#F8FAFC',
        theme_color: '#2563EB',
        icons: [
          {
            src: '/icons/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/pwa-maskable-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      buildSW: {
        swSrc: 'src/sw.js',
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  security: {
    checkOrigin: true,
    // Actions accept 5 MB image uploads (`MAX_UPLOAD_BYTES`). Reserve headroom
    // for multipart/form-data overhead so the full 5 MB is accepted.
    actionBodySizeLimit: 6 * 1024 * 1024,
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "form-action 'self'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "manifest-src 'self'",
        "worker-src 'self'",
      ],
      // Tiptap resizable tables apply dynamic inline `style` attributes.
      styleDirective: {
        resources: ["'self'", "'unsafe-inline'"],
      },
      // The inline theme script in `src/layouts/Layout.astro` is `is:inline`,
      // so Astro does not auto-hash it. Whitelist its SHA-256 digest so the CSP
      // lets it run before first paint (applies the saved theme over
      // `prefers-color-scheme` and prevents FOUC). Recompute the hash if the
      // script content changes.
      scriptDirective: {
        hashes: ['sha256-/PYVQOCAeUhCDNpP/EG1GsWne4kS3Yy7PYwHMS3FTeE='],
      },
    },
  },
})
