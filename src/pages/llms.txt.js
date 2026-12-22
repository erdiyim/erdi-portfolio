// /llms.txt — yapay zekâ araçları için sitenin kısa, düz metin özeti (llmstxt.org biçimi).
// Derlemede üretilir: vaka çalışmaları src/data/vakalar.js'ten, yazılar src/data/yazilar.js'ten gelir;
// yeni vaka ya da yazı eklenince burası kendiliğinden güncellenir. Hizmet metinleri Hizmetler.astro ile aynı tutulmalı.
import { SITE, YAZILAR, yaziUrl } from '../data/yazilar.js';
import { VAKALAR, vakaAdi } from '../data/vakalar.js';

export function GET() {
  const vakalar = VAKALAR.map((v) => `- [${vakaAdi(v, 'tr')}](${SITE}/projeler/${v.slug}/): ${v.ozet.tr}`).join('\n');
  const yazilar = YAZILAR.map((y) => `- [${y.tr.baslik}](${yaziUrl(y.slug)}): ${y.aciklama}`).join('\n');

  const metin = `# Erdi Öcal

> İstanbul'da SEO, GEO ve Google Ads ile işletmelerin bulunmasını sağlayan; gereken web sitesini ve uygulamayı da kendisi geliştiren büyüme uzmanı ve full-stack geliştirici. Shaperon Works'ün kurucu ortağı; SEO tarafındaki markası SEOEVİM.

Site Türkçe ve İngilizce: ${SITE}/ ve ${SITE}/en/

## Hizmetler

- SEO: teknik SEO, anahtar kelime araştırması ve müşterinin dilinde içerik; sağlık, mobilya ve iç mimarlık alanındaki sitelerde Türkçe ve İngilizce.
- GEO: ChatGPT, Gemini ve Google'ın yapay zekâ özetleri markadan bahsetsin diye içerik, yapılandırılmış veri ve güven sinyalleri.
- Google Ads: arama kampanyalarının kurulumu ve bütçe ayarı, arama ve form takibi, düz bir aylık rapor.
- Web sitesi: hızlı açılan, iki dilli siteler; istenirse WhatsApp'tan rezervasyon ve yönetim paneli.
- Uygulama ve oyun: mobil uygulama ve oyun geliştirme, mağaza hazırlığı ve çıkış pazarlaması.

## Vaka çalışmaları

${vakalar}

## Yazılar

${yazilar}

## İletişim

- Teklif formu: ${SITE}/#iletisim
- E-posta: info@erdiocal.com
- SEOEVİM: https://seoevim.com
- Shaperon Works: https://shaperonworks.com
`;

  return new Response(metin, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
