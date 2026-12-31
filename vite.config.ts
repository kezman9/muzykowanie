import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Adres na GitHub Pages: https://kezman9.github.io/muzykowanie/
  base: '/muzykowanie/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Muzykowanie',
        short_name: 'Muzykowanie',
        description: 'Nauka gry na instrumentach dla dzieci',
        lang: 'pl',
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#bfe9ff',
        theme_color: '#bfe9ff',
        categories: ['education', 'music', 'kids'],
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}'] },
});
