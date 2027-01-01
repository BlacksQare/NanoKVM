import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const appDir = fileURLToPath(new URL('.', import.meta.url))
const rootPackage = JSON.parse(readFileSync(resolve(appDir, '../../package.json'), 'utf-8'))

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Never reload on its own: that would drop a running KVM session
      registerType: 'prompt',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        globIgnores: ['screenshots/**'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        // Take control on the first visit too, so that "Update" also works there
        clientsClaim: true
      },
      manifest: {
        id: '/',
        name: 'NanoKVM',
        short_name: 'NanoKVM',
        description: 'See and control another computer from your browser, over USB.',
        lang: 'en',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#08080c',
        theme_color: '#000000',
        categories: ['utilities', 'productivity'],
        // The capture device and serial port can only be used by one window at a time
        launch_handler: { client_mode: 'focus-existing' },
        // An installed app keeps its icon until the address changes, so rename the files with the icon
        icons: [
          { src: '/icons/nanokvm-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/nanokvm-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icons/nanokvm-maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/icons/nanokvm-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/icons/nanokvm-monochrome-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'monochrome'
          }
        ],
        screenshots: [
          {
            src: '/screenshots/control.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Control the other computer'
          },
          {
            src: '/screenshots/wide.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Connect once, and the devices are remembered'
          },
          {
            src: '/screenshots/narrow.png',
            sizes: '540x960',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'Connect once, and the devices are remembered'
          }
        ]
      }
    })
  ],
  define: {
    __APP_VERSION__: JSON.stringify(rootPackage.version)
  },
  resolve: {
    alias: {
      '@nanokvm/core': resolve(appDir, '../../packages/core/src'),
      '@nanokvm/ui': resolve(appDir, '../../packages/ui/src'),
      '@': resolve(appDir, '../../packages/ui/src')
    }
  },
  server: {
    port: 3001
  },
  build: {
    chunkSizeWarningLimit: 2048
  }
})
