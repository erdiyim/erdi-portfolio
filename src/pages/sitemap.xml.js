// /sitemap.xml — derlemede üretilir. Blog adresleri src/data/yazilar.js'ten, proje sayfaları src/data/vakalar.js'ten gelir.
// İki dilli sayfaların hem TR hem /en/ adresi yazılır; her biri xhtml:link ile diğer dildeki karşılığını bildirir.
// Ana sayfa / proje / yasal sayfaların lastmod'u elle: o sayfalarda anlamlı bir değişiklik olunca güncelle.
import { YAZILAR, sonDegisiklik } from '../data/yazilar.js';
import { VAKALAR } from '../data/vakalar.js';
import { SITE, adresler, hreflangListesi } from '../lib/dil.js';

const enYeni = (tarihler) => tarihler.reduce((a, b) => (a > b ? a : b));
const blogSon = enYeni(YAZILAR.map(sonDegisiklik));

// iki: true → TR ve EN sürümü var
const sayfalar = [
  { yol: '/', lastmod: '2026-12-24', changefreq: 'weekly', priority: '1.0', iki: true },
  { yol: '/hakkimda/', lastmod: '2026-12-24', changefreq: 'monthly', priority: '0.7', iki: true },
  ...VAKALAR.map((v) => ({ yol: `/projeler/${v.slug}/`, lastmod: '2026-12-22', changefreq: 'monthly', priority: '0.8', iki: true })),
  { yol: '/blog/', lastmod: enYeni([blogSon, '2026-12-22']), changefreq: 'weekly', priority: '0.8', iki: true },
  ...YAZILAR.map((y) => ({ yol: `/blog/${y.slug}/`, lastmod: sonDegisiklik(y), changefreq: 'monthly', priority: '0.7', iki: true })),
  { yol: '/gizlilik/', lastmod: '2026-12-24', changefreq: 'yearly', priority: '0.3', iki: true },
  { yol: '/privacy', lastmod: '2026-10-29', changefreq: 'yearly', priority: '0.2' },
  { yol: '/support', lastmod: '2026-11-03', changefreq: 'yearly', priority: '0.2' },
];

const kayit = (loc, s) => `    <url>
        <loc>${loc}</loc>
${s.iki ? hreflangListesi(s.yol).map((h) => `        <xhtml:link rel="alternate" hreflang="${h.hreflang}" href="${h.href}"/>`).join('\n') + '\n' : ''}        <lastmod>${s.lastmod}</lastmod>
        <changefreq>${s.changefreq}</changefreq>
        <priority>${s.priority}</priority>
    </url>`;

export function GET() {
  const satirlar = sayfalar.flatMap((s) => {
    if (!s.iki) return [kayit(SITE + s.yol, s)];
    const a = adresler(s.yol);
    return [kayit(a.tr, s), kayit(a.en, s)];
  });
  const govde = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${satirlar.join('\n')}
</urlset>
`;
  return new Response(govde, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
