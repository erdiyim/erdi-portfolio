// og-image.png, apple-touch-icon.png ve favicon.png'yi HTML şablonlarından headless Chrome/Edge ile üretir.
// Çalıştırma (proje kökünden): node tools/gorseller/uret.mjs [og|ikon]   (filtre verilmezse hepsi)
// Tarayıcı yolu bulunamazsa CHROME ortam değişkeniyle verilebilir.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const burasi = path.dirname(fileURLToPath(import.meta.url));
const kok = path.join(burasi, '..', '..');

const adaylar = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].filter(Boolean);
const tarayici = adaylar.find((p) => existsSync(p));
if (!tarayici) throw new Error('Chrome/Edge bulunamadı; CHROME ortam değişkeniyle yolunu ver.');

const isler = [
  { sablon: 'og-image.html', cikti: 'public/og-image.png', g: 1200, y: 630 },
  { sablon: 'og-image.html', cikti: 'public/og-image-en.png', g: 1200, y: 630, ek: '#en' },
  { sablon: 'ikon.html', cikti: 'public/apple-touch-icon.png', g: 180, y: 180, seffaf: true },
  { sablon: 'ikon.html', cikti: 'public/favicon.png', g: 32, y: 32, seffaf: true },
].filter((is) => is.sablon.startsWith(process.argv[2] ?? ''));

for (const is of isler) {
  const cikti = path.join(kok, is.cikti);
  execFileSync(tarayici, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--virtual-time-budget=3000',
    ...(is.seffaf ? ['--default-background-color=00000000'] : []),
    `--window-size=${is.g},${is.y}`, `--screenshot=${cikti}`,
    pathToFileURL(path.join(burasi, is.sablon)).href + (is.seffaf ? '#' + is.g : is.ek ?? ''),
  ], { stdio: 'ignore' });
  console.log('üretildi:', is.cikti);
}
