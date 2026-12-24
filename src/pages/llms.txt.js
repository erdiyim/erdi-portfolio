// /llms.txt — yapay zekâ araçları için sitenin kısa, düz metin özeti (llmstxt.org biçimi).
// Derlemede üretilir: vaka çalışmaları src/data/vakalar.js'ten, yazılar src/data/yazilar.js'ten gelir;
// yeni vaka ya da yazı eklenince burası kendiliğinden güncellenir. Hizmet metinleri Hizmetler.astro ile aynı tutulmalı.
import { SITE, YAZILAR, yaziUrl } from '../data/yazilar.js';
import { VAKALAR, vakaAdi } from '../data/vakalar.js';
import { EPOSTA, WHATSAPP } from '../data/iletisim.js';

export function GET() {
  const vakalar = VAKALAR.map((v) => `- [${vakaAdi(v, 'tr')}](${SITE}/projeler/${v.slug}/): ${v.ozet.tr}`).join('\n');
  const yazilar = YAZILAR.map((y) => `- [${y.tr.baslik}](${yaziUrl(y.slug)}): ${y.aciklama}`).join('\n');

  const metin = `# Erdi Öcal

> İstanbul'da SEO, GEO ve Google Ads ile işletmelerin bulunmasını sağlayan; gereken web sitesini ve uygulamayı da kendisi geliştiren büyüme uzmanı ve full-stack geliştirici. Shaperon Works'ün kurucu ortağı; SEO tarafındaki markası SEOEVİM.

Site Türkçe ve İngilizce: ${SITE}/ ve ${SITE}/en/

## Hizmetler

- Web sitesi: ne yaptığınızı birkaç saniyede anlatan, Türkçe ve İngilizce siteler; istenirse WhatsApp'tan rezervasyon ve yönetim paneli.
- Hız: görsellerin hafifletilmesi, gereksiz kodun ayıklanması; önceki ve sonraki hali Lighthouse ile ölçülür.
- Görünürlük, SEO: teknik SEO ve aranan konularda içerik; sağlık, mobilya ve iç mimarlık alanındaki sitelerde Türkçe ve İngilizce.
- Görünürlük, GEO: ChatGPT ve Gemini gibi yapay zekâ araçları markadan bahsedebilsin diye içerik ve işletme bilgilerinin düzenlenmesi.
- Görünürlük, Google Ads: kampanya kurulumu ve bütçe ayarı, arama ve form takibi, düz bir rapor.
- Mobil uygulama geliştirme.

## Vaka çalışmaları

${vakalar}

## Yazılar

${yazilar}

## İletişim

- Proje formu: ${SITE}/#iletisim
- Deneyim, yetkinlikler ve CV: ${SITE}/hakkimda/
- E-posta: ${EPOSTA}${WHATSAPP ? `\n- WhatsApp: https://wa.me/${WHATSAPP}` : ''}
- SEOEVİM: https://seoevim.com
- Shaperon Works: https://shaperonworks.com
`;

  return new Response(metin, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
