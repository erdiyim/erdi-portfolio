// Hero'nun sabit görselini 3D sahnenin açılış karesinden üretir: public/img/hero/form-{480,800,1200}.webp (saydam)
// Sahne ya da ışık değişince yeniden çalıştırılmalı; paylaşım görseli de bunu kullanır (ardından: uret.mjs og).
// Çalıştırma (proje kökünden): node tools/gorseller/hero-poster.mjs
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const gerek = createRequire(path.join(kok, 'package.json'));
const al = (r, ad) => import(pathToFileURL(r.resolve(ad)).href);
// Vite ve sharp Astro'yla, puppeteer-core Lighthouse'la zaten kurulu geliyor
const { createServer } = await al(createRequire(gerek.resolve('astro')), 'vite');
const { default: puppeteer } = await al(createRequire(gerek.resolve('lighthouse')), 'puppeteer-core');
const { default: sharp } = await al(gerek, 'sharp');

const sunucu = await createServer({ root: kok, configFile: false, logLevel: 'error', server: { port: 4177 } });
await sunucu.listen();
const tarayici = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const sayfa = await tarayici.newPage();
await sayfa.setViewport({ width: 2400, height: 2400 });
await sayfa.goto(`${sunucu.resolvedUrls.local[0]}tools/gorseller/hero-poster.html?boyut=2400`);
await sayfa.waitForFunction(() => document.title === 'hazir', { timeout: 30000 });
const kare = await sayfa.screenshot({ omitBackground: true });
await tarayici.close();
await sunucu.close();

mkdirSync(path.join(kok, 'public/img/hero'), { recursive: true });
for (const g of [480, 800, 1200]) {
  const { size } = await sharp(kare).resize(g, g).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(path.join(kok, `public/img/hero/form-${g}.webp`));
  console.log(`form-${g}.webp ${(size / 1024).toFixed(1)} KB`);
}
process.exit(0);
