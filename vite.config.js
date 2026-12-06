import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';

// GitHub Pages serves this repo at /wanna-be-mine--/
const BASE = '/wanna-be-mine--/';

const readContent = () => JSON.parse(readFileSync(new URL('./src/content.json', import.meta.url), 'utf8'));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Build-time touches to index.html:
 * - fill the gift-box text from content.json (the box is plain HTML so it shows instantly)
 * - preload her Home photo at LOW priority: it downloads while she looks at the gift box,
 *   without stealing bandwidth from the script the box needs to open
 */
function contentIntoHtml() {
  return {
    name: 'content-into-html',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const c = readContent();
        const I = c.intro || {};
        const nick = c.birthday?.nickname || c.names?.her || '';
        const out = html
          .replaceAll('%%INTRO_TAG%%', esc(`${I.tag || 'for you'}, ${nick}`))
          .replaceAll('%%INTRO_LINE%%', esc(I.line || ''))
          .replaceAll('%%INTRO_CTA%%', esc(I.cta || 'tap to open ♡'));
        const photo = c.hero?.heroPhoto;
        const tags = photo
          ? [{ tag: 'link', attrs: { rel: 'preload', as: 'image', href: BASE + photo.replace(/^\/+/, ''), fetchpriority: 'low', ...(photo.endsWith('.webp') && { type: 'image/webp' }) }, injectTo: 'head' }]
          : [];
        return { html: out, tags };
      },
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [tailwindcss(), contentIntoHtml()],
  build: { target: 'es2020', cssCodeSplit: true },
});
