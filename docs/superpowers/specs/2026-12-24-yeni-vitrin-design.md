# Yeni vitrin: tasarım notu (onay: 2026-12-24)

**Neden:** Site kişisel CV gibi duruyor. Üst düzey web işi yapan ve teklif isteyen müşteri getiren bir vitrine dönüşecek.

**Düşmeyecekler:** SEO/meta etiketleri, adresler, TR/EN yapısı, erişilebilirlik, Lighthouse puanları, temiz Türkçe. Uydurma sonuç ya da rakam yazılmaz.

**Mimari:** Astro + Vite kalır. `three` ve `gsap` paket olarak eklenir; 3D yalnızca uygun masaüstünde, sayfa yüklendikten sonra iner.

**Görsel dil:** Zemin `#0b0b0e`, kırık beyaz metin, tek vurgu `#7f5af0` (metinde `#9d84f5`). Inter, büyük ve sıkı başlık. Cam yalnızca menüde ve birkaç kartta. Açık tema tüm siteden kalkar.

**3D sahne:** Kendi üstüne kıvrılan akışkan koyu cam şerit. Fare yaklaşınca yumuşak maskeyle altındaki tel kafes görünür (dışarıda tasarım, içeride kod). Kaydırınca tel kafese çözülerek sahneden ayrılır. Hafif sürüm: aynı sahnenin sabit görseli.

**Onaylanan seçimler**
1. Sonucu olmayan işte "Durum" yazılır; ölçülen hız ve gerçek müşteri sözü kullanılır.
2. Ziyaretçiye "siz": "Projenizi Başlatın", "Seçilmiş İşler".
3. Google Ads, SEO ve GEO ile birlikte "Görünürlük" altında kalır.
4. Deneyim, yetenekler ve CV yeni `/hakkimda/` sayfasına taşınır.
5. Oyunlar "Stüdyo işleri" satırında küçük durur.
6. Açık tema kalkar.

**Değerlendirilen yollar:** Sıfırdan Vite sitesi (SEO ve içerik riski, gereksiz), hazır 3D düzenleyici gömmek (ağır, dış bağımlılık), mevcut Astro'ya eklemek (seçilen).

**Fazlar:** (1) Hero, menü, 3D, paylaşım görseli. (2) Seçilmiş İşler, hizmetler, süreç (eski hero'daki Analiz/Kurulum/Rapor adımları buraya gelir), `/hakkimda/`. (3) Form, e-posta kopyalama, WhatsApp, KVKK, son ölçüm. En erken Faz 2'den sonra yayın.

**Faz 1 ölçümü (2026-12-24, yerel, 3 ölçümün ortancası, animasyonlar açık, iki sürüm art arda)**

| | Eski telefon | Yeni telefon | Eski masaüstü | Yeni masaüstü (3D inmiş) |
|---|---|---|---|---|
| Performans | 86 | 91 | 88 | 100 |
| Erişilebilirlik / En iyi uygulama / SEO | 100 | 100 | 100 | 100 |
| LCP | 1,32 sn | 1,51 sn | 0,36 sn | 0,42 sn |
| TBT | 547 ms | 369 ms | 295 ms | 0 ms |
| CLS | 0,034 | 0 | 0,002 | 0 |

3D paket: 148 KB (brotli), yalnızca uygun masaüstünde iner. Kare hızı: RTX 3050 Ti ~200, Intel Iris Xe 164-199 (1080p ve 900p).

**Faz 2 (2026-12-24):** Sıra Hero → Seçilmiş İşler → Hizmetler → Süreç → kısa tanıtım → Yazılar → İletişim. Kartlardaki puanlar yayındaki sitelerde aynı gün ölçüldü (3 ölçümün ortancası): osmancihan.com SEO ve erişilebilirlik 100 (hız 84 masaüstü, 70 telefon; kartta yazmaz), laminagarden.net hız 100/100. Deneyim, yetkinlikler ve CV `/hakkimda/` ile `/en/hakkimda/` sayfasında. Ana sayfadaki yazı ve proje pencereleri kalktı, kartlar doğrudan sayfasına gider. Kart derinliği yalnızca CSS (`animation-timeline: view()`).

| Faz 2 ölçümü (yerel, animasyonlar açık) | Performans | LCP | TBT | CLS |
|---|---|---|---|---|
| Ana sayfa, telefon (85/99/96) | 96 | 1,66 sn | 203 ms | 0 |
| Ana sayfa, masaüstü (3 ölçüm) | 100 | 0,48 sn | 0 ms | 0 |
| `/hakkimda/`, telefon (tek ölçüm) | 100 | 0,82 sn | 11 ms | 0 |

Erişilebilirlik, en iyi uygulama ve SEO hepsinde 100.

**Faz 3 (2026-12-24):** İletişim bölümü iki sütun: solda çağrı, e-posta adresi ve tek tıkla kopyalama; sağda cam form. Telefon numarası istenmez. Konu seçilirse mesaj boş kalabilir. Seçilen konular mesajın başına "İhtiyaç: …" diye yazılır, bu yüzden EmailJS şablonu ve panel değişmedi. E-posta ile panelden biri ulaşınca başarı gösterilir; ikisi de ulaşmazsa yazılanlar kalır ve hazır e-posta bağlantısı çıkar.

- WhatsApp: numara `src/data/iletisim.js` içindeki `WHATSAPP` alanına yazılınca düğme, llms.txt satırı ve gizlilik metnindeki bölüm birlikte açılır. Boşken hiçbiri basılmaz.
- Çerez bildirimi telefonda hero düğmeleri geçilince açılır (ilk ekranda düğmeleri kapatıyordu); onay verilmeden Analytics yine yüklenmez.
- Vaka ve blog sayfalarının sonunda forma götüren çağrı var (`src/components/Cagri.astro`).
- Vaka galerilerindeki uzamış telefon görselleri düzeltildi (`height: auto` eksikti). Dört görselli galeri masaüstünde tek sıra.
- İç sayfalar: yazı tipleri önden yüklenir (gizlilik sayfasındaki 0,13 kayma sıfırlandı), blog ara başlıkları `h2`.

| Faz 3 ölçümü (yerel, animasyonlar açık) | Performans | LCP | TBT | CLS |
|---|---|---|---|---|
| Ana sayfa, telefon (99/97/98) | 98 | 1,66 sn | 142 ms | 0 |
| Ana sayfa, masaüstü (99/99/100) | 99 | 0,47 sn | 83 ms | 0 |
| Vaka sayfası, telefon (99/100/100) | 100 | 0,60 sn | 63 ms | 0 |
| `/en/`, gizlilik, blog yazısı, telefon (tek ölçüm) | 100 | 1,66 / 0,60 / 0,60 sn | 65 / 16 / 78 ms | 0 |

Erişilebilirlik, en iyi uygulama ve SEO ölçülen her sayfada 100.

**3D her zaman kendiliğinden oynar (Erdi'nin kararı, 2026-12-24):** "3D'yi oynat" düğmesi kalktı. "Hareketi azalt" açık olan masaüstlerinde de sahne başlar; onlarda yalnızca kaydırınca kameraya süzülme yapılmaz. "Hareketi durdur" düğmesi kalır (WCAG 2.2.2). Telefonda hız için sabit görsel gösterilir.
