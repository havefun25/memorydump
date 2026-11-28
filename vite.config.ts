/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages では https://havefun25.github.io/memorydump/ で公開する
export default defineConfig({
  base: '/memorydump/',
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC') },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'memorydump',
        short_name: 'memorydump',
        description: '考えを書き出して、週1回ふり返るメモ',
        lang: 'ja',
        start_url: '/memorydump/',
        scope: '/memorydump/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#2f5bc8',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
  },
})
