import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages project sites live at /<repo-name>/.
// The deploy workflow sets VITE_BASE automatically. Locally './' just works.
export default defineConfig({
  base: process.env.VITE_BASE || './',
  build: {
    rollupOptions: {
      output: {
        // Keep Firebase in its own chunk so it can be excluded from the
        // offline precache — it is only needed when live reports are on.
        manualChunks: (id) => (id.includes('firebase') ? 'firebase' : undefined),
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'audio/*.mp3'],
      manifest: {
        name: 'Dir Sahulat — دیر سہولت',
        short_name: 'Dir Sahulat',
        description: 'Offline-first help for Lower & Upper Dir: offices, documents, doctors, roads, emergency.',
        lang: 'ur',
        dir: 'ltr',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#f6f8f7',
        theme_color: '#0b3d2e',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,mp3,webmanifest}'],
        globIgnores: ['**/firebase-*.js'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/audio/'),
            handler: 'CacheFirst',
            options: { cacheName: 'dir-audio', expiration: { maxEntries: 30 } }
          },
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: { cacheName: 'dir-fonts', expiration: { maxEntries: 10 } }
          }
        ]
      }
    })
  ]
})
