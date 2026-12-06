import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves this repo at /wanna-be-mine--/
export default defineConfig({
  base: '/wanna-be-mine--/',
  plugins: [tailwindcss()],
  build: { target: 'es2020', cssCodeSplit: true },
});
