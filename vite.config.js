import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'VocabPro Learning App',
        short_name: 'VocabPro',
        description: 'Ứng dụng học từ vựng thông minh của Ly',
        theme_color: '#0D0D14',
        background_color: '#0D0D14',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        // Cấu hình để cache cả những file dữ liệu từ API bên ngoài (như link mp3)
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://api.dictionaryapi.dev',
            handler: 'CacheFirst',
            options: {
              cacheName: 'api-audio-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30, // Lưu 30 ngày
              },
            },
          },
        ],
      },
    })
  ],
})