// /sitemap.xml — derlemede üretilir (eskiden public/sitemap.xml elle tutuluyordu).
// Blog adresleri src/data/yazilar.js'ten, proje sayfaları src/data/vakalar.js'ten gelir.
// Ana sayfa / proje / yasal sayfaların lastmod'u elle: o sayfalarda anlamlı bir değişiklik olunca güncelle.
import { SITE, YAZILAR, yaziUrl, sonDegisiklik } from '../data/yazilar.js';
import { VAKALAR } from '../data/vakalar.js';

const enYeni = (tarihler) => tarihler.reduce((a, b) => (a > b ? a : b));
const blogSon = enYeni(YAZILAR.map(sonDegisiklik));

const adresler = [
  { loc: `${SITE}/`, lastmod: '2026-12-06', changefreq: 'weekly', priority: '1.0' },
  ...VAKALAR.map((v) => ({ loc: `${SITE}/projeler/${v.slug}/`, lastmod: '2026-11-12', changefreq: 'monthly', priority: '0.8' })),
  { loc: `${SITE}/blog/`, lastmod: blogSon, changefreq: 'weekly', priority: '0.8' },
  ...YAZILAR.map((y) => ({ loc: yaziUrl(y.slug), lastmod: sonDegisiklik(y), changefreq: 'monthly', priority: '0.7' })),
  { loc: `${SITE}/privacy`, lastmod: '2026-10-29', changefreq: 'yearly', priority: '0.2' },
  { loc: `${SITE}/support`, lastmod: '2026-11-03', changefreq: 'yearly', priority: '0.2' },
];

export function GET() {
  const govde = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${adresler.map((a) => `    <url>
        <loc>${a.loc}</loc>
        <lastmod>${a.lastmod}</lastmod>
        <changefreq>${a.changefreq}</changefreq>
        <priority>${a.priority}</priority>
    </url>`).join('\n')}
</urlset>
`;
  return new Response(govde, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
