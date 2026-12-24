// "Seçilmiş İşler" kart görsellerini vaka sayfalarındaki büyük görsellerden küçültür: public/img/projeler/kart/
// Kaynak görsel değişince (proje kökünden): node tools/gorseller/is-kartlari.mjs
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const P = 'public/img/projeler/';
mkdirSync(`${P}kart`, { recursive: true });
const isler = [
  ['osmancihan/ana-sayfa.webp', 'osmancihan', [800, 1440]],
  ['lamina/ana-sayfa.jpg', 'lamina', [800, 1440]],
  ['delete-ead-core.webp', 'delete', [320]],
  ['pawnshop/kapak.jpg', 'pawnshop', [320]],
];
for (const [kaynak, ad, genislikler] of isler) for (const g of genislikler) {
  const { size } = await sharp(P + kaynak).resize(g, Math.round((g * 9) / 16), { position: ad === 'delete' ? 'left' : 'centre' }).webp({ quality: 78, effort: 6 }).toFile(`${P}kart/${ad}-${g}.webp`);
  console.log(`${ad}-${g}.webp ${(size / 1024).toFixed(1)} KB`);
}
