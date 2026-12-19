import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '.astro/**',
      'assets/original/**',
      'public/icons/**',
      '**/*.astro',
      '**/*.svelte',
    ],
  },
  {
    files: ['src/sw.js'],
    languageOptions: {
      globals: {
        self: 'readonly',
        caches: 'readonly',
        console: 'readonly',
        fetch: 'readonly',
        Promise: 'readonly',
      },
    },
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
])
