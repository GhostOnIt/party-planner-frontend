/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { publicMetadata } from './scripts/public-metadata'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), publicMetadata()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      reportsDirectory: './coverage',
      exclude: [
        'node_modules/',
        'dist/',
        'src/test/',
        'src/**/*.d.ts',
        '**/*.config.*',
        'src/main.tsx',
        'src/vite-env.d.ts',
      ],
    },
  },
  // Optimisations pour le développement
  server: {
    hmr: {
      overlay: true,
    },
  },
  // Optimisations pour la production
  build: {
    chunkSizeWarningLimit: 500,
    // Optimiser les assets (images)
    assetsInlineLimit: 4096, // Inline les assets < 4KB, sinon fichiers séparés
  },
  // Optimiser les dépendances
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
  },
})
