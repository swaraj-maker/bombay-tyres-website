import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

// Header/footer live in partials/ and are inlined at build time, so pages ship as plain static HTML.
const partials = () => ({
  name: 'html-partials',
  transformIndexHtml(html) {
    return html.replace(/<!--\s*@(\w+)\s*-->/g, (_, name) => readFileSync(resolve(__dirname, `partials/${name}.html`), 'utf8'));
  },
});

export default defineConfig({
  base: '/',
  plugins: [partials()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        wheels: resolve(__dirname, 'wheels.html'),
        stores: resolve(__dirname, 'stores.html'),
        about: resolve(__dirname, 'about.html'),
        contact: resolve(__dirname, 'contact.html'),
      },
    },
  },
});
