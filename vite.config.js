import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';

const BASE = '/wanna-be-mine--/';

// Preload her Home photo so it starts downloading with the page, not after the JS runs.
function preloadHeroPhoto() {
  return {
    name: 'preload-hero-photo',
    transformIndexHtml() {
      const content = JSON.parse(readFileSync(new URL('./src/content.json', import.meta.url), 'utf8'));
      const photo = content.hero?.heroPhoto;
      if (!photo) return [];
      const type = photo.endsWith('.webp') ? 'image/webp' : undefined;
      return [{ tag: 'link', attrs: { rel: 'preload', as: 'image', href: BASE + photo.replace(/^\/+/, ''), fetchpriority: 'high', ...(type && { type }) }, injectTo: 'head' }];
    },
  };
}

// GitHub Pages serves this repo at /wanna-be-mine--/
export default defineConfig({
  base: BASE,
  plugins: [tailwindcss(), preloadHeroPhoto()],
  build: { target: 'es2020', cssCodeSplit: true },
});
