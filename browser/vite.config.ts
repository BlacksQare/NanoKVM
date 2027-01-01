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
        globPatterns: ['**/*.{js,css,html,ico,png}'],
        globIgnores: ['screenshots/**'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        // Take control on the first visit too, so that "Update" also works there
        clientsClaim: true
      },
      manifest: {
        id: '/',
        name: 'NanoKVM-USB',
        short_name: 'NanoKVM-USB',
        description: 'Control another computer through a NanoKVM-USB device.',
        lang: 'en',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#000000',
        theme_color: '#000000',
        categories: ['utilities', 'productivity'],
        // The capture device and serial port can only be used by one window at a time
        launch_handler: { client_mode: 'focus-existing' },
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icons/maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ],
        screenshots: [
          {
            src: '/screenshots/wide.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Select the USB device'
          },
          {
            src: '/screenshots/narrow.png',
            sizes: '540x960',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'Select the USB device'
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
