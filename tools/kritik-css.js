// style.min.css'i index.html'in <head>'ine <style> olarak gömer.
// Neden: ayrı CSS isteği mobilde ilk çizimi (FCP/LCP) bir tur daha bekletiyordu
// (PageSpeed "oluşturma engelleme istekleri"). Ana sayfa artık CSS için ikinci isteği beklemez.
// Çalıştırma: npm run minify (minify:css'ten sonra otomatik çalışır).
const fs = require('fs');
const path = require('path');

const kok = path.join(__dirname, '..');
const htmlYol = path.join(kok, 'index.html');
const css = fs.readFileSync(path.join(kok, 'style.min.css'), 'utf8').trim();

if (/<\/style/i.test(css)) throw new Error('style.min.css içinde </style geçiyor, gömülemez.');

const html = fs.readFileSync(htmlYol, 'utf8');
const desen = /(<!-- KRITIK-CSS:BASLA[^>]*-->)[\s\S]*?(<!-- KRITIK-CSS:BITIR -->)/;
if (!desen.test(html)) throw new Error('index.html içinde KRITIK-CSS işaretleri bulunamadı.');

const yeni = html.replace(desen, (_, bas, bit) => `${bas}\n    <style>${css}</style>\n    ${bit}`);
if (yeni !== html) {
    fs.writeFileSync(htmlYol, yeni);
    console.log('kritik-css: style.min.css index.html içine gömüldü (' + Buffer.byteLength(css) + ' bayt).');
}
