// @ts-check
import { defineConfig } from 'astro/config';
import { readFile, writeFile } from 'node:fs/promises';
import { minify } from 'terser';

// public/app.js klasik (modül olmayan) bir betik: lenis → emailjs → app sırasıyla defer yüklenir.
// Vite public/ dosyalarına dokunmadığı için derleme bitince dist/app.js'i terser ile küçültüyoruz.
const appKucult = {
  name: 'app-js-kucult',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const yol = new URL('app.js', dir);
      const kaynak = await readFile(yol, 'utf8');
      const { code } = await minify(kaynak, { compress: true, mangle: true });
      if (!code) throw new Error('app.js küçültülemedi');
      await writeFile(yol, code);
      logger.info(`app.js küçültüldü: ${kaynak.length} → ${code.length} bayt`);
    },
  },
};

export default defineConfig({
  site: 'https://www.erdiocal.com',
  build: {
    // Tüm CSS <head>'e satır içi gömülür: ayrı CSS isteği ilk çizimi (FCP/LCP) bekletmesin.
    inlineStylesheets: 'always',
  },
  integrations: [appKucult],
});
