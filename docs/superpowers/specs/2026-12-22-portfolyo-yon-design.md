# Portfolyo: kanıt, ölçüm ve sitenin rolü (kısa tasarım)

Tarih: 2026-12-22 · Onay: Erdi ("Evet başla"), osmancihan.com eklemesiyle

## Niyet

erdiocal.com, SEOEVİM ve Shaperon Works'ün arkasındaki kişinin sayfası olur. Satış SEOEVİM'de kalır, bu site
güven ve kanıt sunar. Asıl ziyaretçi işletme sahibi; işveren ikinci planda.

## Hedefler

- **Öne çıkan müşteri işi:** osmancihan.com (tasarım ve kod tamamen Erdi'nin; SEO/GEO çalışması yeni başladı)
  yeni vaka çalışması olur ve ana sayfadaki geniş kartı alır.
- **Ölçüm:** form başarılı olunca GA4'e `generate_lead`, e-posta tıklamasında `contact` olayı; yalnızca çerez onayı
  verilmiş ve Analytics yüklenmişse.
- **Teknik temizlik:** maske preload'una `crossorigin`; CSP'den kullanılmayan `cdn.jsdelivr.net` ve `unpkg.com`;
  telif yılı derleme yılından; `/privacy` ve `/support` bağlantıları kanonik adrese; `/llms.txt` verilerden üretilir;
  site haritasında değişen sayfaların tarihi.
- **Ana sayfa müşteri diline:** hero'da ana buton "Teklif Al"; "CV İndir" Hakkımda'ya taşınır; Work and Travel kartı
  zaman çizelgesinden çıkar (CV'de duruyor); yetkinlikler müşterinin anlayacağı başlıklarla yeniden gruplanır.
- **Blog:** liste sayfasının başlığı, açıklaması ve RSS açıklaması işletmelere yönelik olur.

## Hedef dışı

- Yeni blog yazıları: Erdi'nin gerçek deneyimine dayanmalı; konu önerilir, yazılmaz.
- SEOEVİM ve Shaperon sitelerindeki değişiklikler (ayrı kod tabanları).
- "Teklif Al"ı SEOEVİM'e yönlendirmek: isteğe bağlı bırakıldı, şimdilik sitedeki form.

## Anti-hedefler

- Uydurma rakam, alıntı ya da sonuç yok. osmancihan.com vakasında sonuç rakamı verilmez; durum "SEO ve GEO çalışması sürüyor".
- Çerez onayı olmadan analitik olay gönderilmez.
- Mobil sayfa gereğinden fazla uzamaz.

## Kısıtlar

- Astro 7, statik derleme. Metin Türkçe yazılır, İngilizcesi `data-en`'de durur (middleware `/en/`'de yerleştirir).
- Vaka sayfaları `src/data/vakalar.js`'ten üretilir; site haritası ve `/en/` sürümleri listeden otomatik çıkar.
- Bu makinede Node.js yok: derleme doğrulaması için kurulum gerekir (Erdi'nin onayıyla).

## Yaklaşımlar (ana sayfadaki proje kartları)

1. osmancihan.com La'mina'nın yerini alır, La'mina ana sayfadan çıkar (sayfası kalır). Sayfa kısa kalır, ama ikinci
   müşteri işi görünmez olur.
2. **Seçilen:** osmancihan.com geniş kart; La'mina, Delete ve Pawn Shop masaüstünde üç sütunlu küçük kartlar.
   İki müşteri işi görünür, osmancihan.com öne çıkar; mobilde bir kart kadar uzar. Erdi'nin "La'mina basit,
   daha detaylısı bu" yönüne uyuyor.
3. İki geniş müşteri kartı ve iki küçük oyun kartı. La'mina'yı osmancihan.com ile eşit gösterir; istenen vurguya ters.

## Benim kararlarım

- Vaka adresi `/projeler/osman-cihan/`; görseller `public/img/projeler/osmancihan/` (WebP, canlı siteden headless
  Chrome ile alındı: masaüstü 1440×810, kart 1200×480, dört telefon ekranı 516×1010).
- "Sonraki proje" sırası: osman-cihan → lamina-garden → delete-ead-core → luxury-pawn-shop → osman-cihan.
- Vaka metni yalnızca canlı sitede doğrulanabilenleri ve Erdi'nin söylediklerini anlatır (Astro, Cloudflare, yerel
  işletme şeması, proje galerileri, WhatsApp, süreç sayfası, markalar sayfası).
- Yetkinlikler: mevcut etiketler yeniden gruplanır; sitede kanıtı olmayan yetenek eklenmez.
- Deneyim'deki "iç mimarlık sitesini yapıyorum" cümlesi güncellenir (site yayında, SEO/GEO sürüyor) ve vakaya bağlanır.
- Hizmetler'deki SEO kartına iç mimarlık eklenir.

## Uygulayana kalan

- Metinlerin son hali, CSS ayrıntıları, olay parametre adları.
