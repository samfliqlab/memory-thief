import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves the site from /<repo>/. Override with BASE_PATH for other hosts.
const base = process.env.BASE_PATH ?? '/memory-thief/';

// The art manifest carries generation prompts; the game only needs codes + descriptions.
const slimManifest = () => ({
  name: 'slim-media-manifest',
  transform(code: string, id: string) {
    if (!id.endsWith('media-manifest.json')) return null;
    const m = JSON.parse(code.startsWith('export') ? '{}' : code);
    if (!m.shots) return null;
    const slim = { style: '', shots: m.shots.map(({ code: c, group, description }: Record<string, string>) => ({ code: c, group, description, prompt: '' })) };
    return { code: JSON.stringify(slim), map: null };
  },
  enforce: 'pre' as const,
});

export default defineConfig({
  base,
  plugins: [
    slimManifest(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'The Memory Thief',
        short_name: 'Memory Thief',
        description: 'They told you that you had no soulmate. You remember three.',
        theme_color: '#07070c',
        background_color: '#07070c',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // New deploys take over at once (the page then reloads itself, see main.tsx).
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        // App shell + art are precached; videos and music stream and are cached on first play.
        globPatterns: ['**/*.{js,css,html,png,svg,webp}'],
        globIgnores: ['**/media/studio/**'], // ~200 design/dress states: cached as they're viewed, not on install
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          { urlPattern: /\/media\/studio\/.*\.webp$/, handler: 'CacheFirst', options: { cacheName: 'studio', expiration: { maxEntries: 250 } } },
          { urlPattern: /\/audio\/.*\.mp3$/, handler: 'CacheFirst', options: { cacheName: 'audio', expiration: { maxEntries: 40 }, rangeRequests: true } },
          { urlPattern: /\/video\/.*\.(mp4|jpg|vtt)$/, handler: 'CacheFirst', options: { cacheName: 'video', expiration: { maxEntries: 12 }, rangeRequests: true } },
          { urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, handler: 'StaleWhileRevalidate', options: { cacheName: 'fonts' } },
        ],
      },
    }),
  ],
  test: { environment: 'node' },
});
