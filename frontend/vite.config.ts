import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: 'autoUpdate',

      manifest: {
        name: 'Aashin Intelligence',
        short_name: 'Aashin',

        theme_color: '#0f172a',
        background_color: '#0f172a',

        display: 'standalone',
      },
    }),
  ],
})