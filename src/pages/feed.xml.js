// /feed.xml — RSS 2.0. Derlemede src/data/yazilar.js'ten üretilir (eskiden public/feed.xml elle tutuluyordu).
import { SITE, YAZILAR, yaziUrl } from '../data/yazilar.js';

const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// RSS RFC 822 tarihi ister; yazılar İstanbul saatiyle gece yarısı yayımlanmış sayılır.
const rfc822 = (gun) => new Date(`${gun}T00:00:00+03:00`).toUTCString();

export function GET() {
  const ogeler = YAZILAR.map((y) => `
    <item>
      <title>${xml(y.tr.baslik)}</title>
      <link>${yaziUrl(y.slug)}</link>
      <description>${xml(y.aciklama)}</description>
      <category>${xml(y.tr.kategori)}</category>
      <pubDate>${rfc822(y.yayin)}</pubDate>
      <guid>${SITE}/blog/${y.slug}</guid>
    </item>`).join('\n');

  const govde = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Erdi Öcal — SEO, Reklam ve Web Notları</title>
    <link>${SITE}/blog/</link>
    <description>Erdi Öcal'ın işletmeler için SEO, Google Ads ve web siteleri üzerine yazıları.</description>
    <language>tr</language>
    <lastBuildDate>${rfc822(YAZILAR[0].yayin)}</lastBuildDate>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${ogeler}

  </channel>
</rss>
`;
  return new Response(govde, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
