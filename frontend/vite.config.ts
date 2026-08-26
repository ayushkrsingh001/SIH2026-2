import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'Pashu Rakshak',
        short_name: 'PashuRakshak',
        description: 'AI-assisted livestock health platform',
        theme_color: '#004c22',
        background_color: '#f8faf7',
        display: 'standalone',
      }
    })
  ],
})
