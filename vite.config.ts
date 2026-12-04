import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateContent } from './src/content/validate';

const contentPath = fileURLToPath(new URL('./src/content/stops.json', import.meta.url));

/** Fails the build (and therefore the Vercel deploy) if stops.json breaks the schema. */
function validateStops(): Plugin {
  return {
    name: 'validate-stops-json',
    buildStart() {
      const errors = validateContent(JSON.parse(readFileSync(contentPath, 'utf8')));
      if (errors.length) {
        this.error(`src/content/stops.json no es válido:\n  - ${errors.join('\n  - ')}`);
      }
    },
  };
}

export default defineConfig({
  plugins: [validateStops()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
  },
  server: { port: 5173 },
  preview: { port: 4173 },
});
