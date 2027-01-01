import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import viteTsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [
    react(),
    viteTsconfigPaths(),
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
        name: 'NanoKVM-USB',
        short_name: 'NanoKVM',
        description: 'See and control another computer over USB with a NanoKVM-USB.',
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
        icons: [
          { src: '/icons/app-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/app-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icons/app-maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/icons/app-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/icons/app-monochrome-512.png',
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
  server: {
    port: 3001
  },
  build: {
    chunkSizeWarningLimit: 2048
  }
});
