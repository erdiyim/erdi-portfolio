# Portfolyo Yönü Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** erdiocal.com'u müşteriye konuşan, kanıt gösteren ve kendi dönüşümünü ölçen bir kişi sayfasına çevirmek; osmancihan.com'u öne çıkan vaka yapmak.

**Architecture:** İçerik veriden üretiliyor (`src/data/vakalar.js`, `src/data/yazilar.js`); bileşenler Türkçe yazar, İngilizcesi `data-en`'de; `/en/` sayfalarını middleware çevirir. Değişiklikler mevcut kalıplara eklenir, yeni kütüphane yok.

**Tech Stack:** Astro 7 (statik), düz JS (`public/app.js`), Vercel başlıkları (`vercel.json`), GA4 (onaya bağlı).

**Spec:** `docs/superpowers/specs/2026-12-22-portfolyo-yon-design.md`

## Global Constraints

- Metin Türkçe yazılır, İngilizcesi `data-en` / `data-en-alt` / `data-en-aria` özniteliğinde; vaka metinleri `{ tr, en }` alanlarında.
- Uydurma rakam, alıntı ya da sonuç yok. osmancihan.com vakasının durumu: "SEO ve GEO çalışması sürüyor".
- Analitik olayı yalnızca `window.analitikYuklendi === true` iken gönderilir.
- Ziyaretçiye "siz" diye hitap; buton dili "Teklif Al / Get a Quote".
- Node ≥ 22.23 (CI'da 24); doğrulama `npm run build` ile.
- Commit yalnızca Erdi isterse.

## Review Focus

1. `/en/` sayfalarında yeni metinler İngilizce çıkmalı: `data-en` eksik kalan her yeni metin `/en/`'de Türkçe görünür. → Task 6'da `dist/en/` taraması.
2. Çerez reddedilmişken hiçbir olay `dataLayer`'a düşmemeli (sonradan onay verilirse eski olaylar gönderilmesin). → Task 2'de `olayGonder` tarayıcıda iki durumda denenir.
3. 1025–1200 px arası masaüstünde üç küçük proje kartı okunaklı kalmalı, mobilde dört kart tek sütun. → Task 4 ve Task 6'da üç genişlikte ekran görüntüsü.
4. Yeni vaka iki dilde, kanonik ve hreflang doğru, site haritasında iki kayıt. → Task 6'da `dist` kontrolü.
5. `/llms.txt` Türkçe karakterleri bozmadan `text/plain; charset=utf-8` ile dönmeli. → Task 5 doğrulaması.

---

### Task 1: Teknik temizlik

**Files:**
- Modify: `src/layouts/AnaSayfa.astro` (maske preload'u, satır 106)
- Modify: `vercel.json` (CSP `script-src`)
- Modify: `src/components/ana/Alt.astro`, `src/layouts/BlogKabuk.astro`, `src/pages/privacy.astro`, `src/pages/support.astro` (telif yılı)
- Modify: `src/data/vakalar.js` (`/privacy/` → `/privacy`, `/support/` → `/support`), `src/pages/support.astro` (`https://erdiocal.com/privacy` → `/privacy`)

- [ ] Maske preload'una `crossorigin` ekle (CSS `mask-image` CORS ile çekiyor; konsol uyarısı "credentials mode does not match" kaybolmalı).
- [ ] CSP'den `https://cdn.jsdelivr.net` ve `https://unpkg.com` çıkar; başka bir şeye dokunma.
- [ ] Dört yerde `2026` yerine derleme yılı: `const yil = new Date().getFullYear();` (Alt'ta `data-tr`/`data-en` şablon dizesiyle).
- [ ] Doğrula: `grep -rn "copy; 2026\|© 2026" src` boş; `grep -n "jsdelivr\|unpkg" vercel.json` boş; `grep -rn "/privacy/\|/support/" src` yalnızca kanonik olmayan bağlantı içermiyor.

### Task 2: Kendi dönüşümünü ölçme

**Files:**
- Modify: `public/app.js` (bölüm 10 İLETİŞİM FORMU ve yeni küçük yardımcı)

**Interfaces:**
- Produces: `function olayGonder(ad: string, parametreler?: object): void` — yalnızca `window.analitikYuklendi && typeof gtag === 'function'` ise `gtag('event', ad, parametreler)` çağırır.

- [ ] `olayGonder`'i dosyanın başındaki yardımcıların yanına ekle.
- [ ] Form başarılı olunca (`.then(() => { durumEl.textContent = mt.basarili; ...` içinde): `olayGonder('generate_lead', { method: 'form', dil })`. mailto yedeği (`EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY'` dalı) olay göndermez.
- [ ] `a[href^="mailto:"]` tıklamasında: `olayGonder('contact', { method: 'email' })`.
- [ ] Doğrula (tarayıcı konsolu, form gönderilmeden): `analitikYuklendi` yokken `olayGonder('test')` sonrası `dataLayer`'da `test` yok; `window.analitikYuklendi = true` ve sahte `gtag` ile çağrı geçiyor.

### Task 3: osmancihan.com vaka çalışması

**Files:**
- Create (hazır): `public/img/projeler/osmancihan/{ana-sayfa,kart,tel-ana,tel-projeler,tel-villa,tel-surec}.webp`
- Modify: `src/data/vakalar.js` (VAKALAR başına yeni kayıt; `sonraki` zinciri)

**Interfaces:**
- Produces: `slug: 'osman-cihan'`, adres `/projeler/osman-cihan/`, kart görseli `/img/projeler/osmancihan/kart.webp` (1200×480).

- [ ] Kayıt alanları mevcut şemayla: `baslik: 'Osman Cihan · İç Mimar'`, `kategori: Web Sitesi · Müşteri Projesi`, `meta` (Rol: tasarım, geliştirme, SEO/GEO · Müşteri: Osman Cihan, OC Home Concept, İznik · Kapsam: 9 sayfalık site · Araçlar: Astro, Cloudflare, Schema.org), `butonlar` (Siteyi Ziyaret Et → https://osmancihan.com, `dis`, `dolu`), `kapak` (`ana-sayfa.webp`, `oran: '16 / 9'`, 1440×810).
- [ ] `bolumler`: Hedef · Neler Yaptım · Teknik SEO temeli · Ekranlar (`galeri: { tip: 'telefon' }`, dört görsel 516×1010) · Durum. Yalnızca canlı sitede doğrulananlar: proje galerileri ve kategori filtresi, ışık kutusu, 6 adımlı süreç sayfası, markalar sayfası, WhatsApp ve telefon, yerel işletme şeması (adres, konum, çalışma saatleri, harita), site haritası, WebP görseller.
- [ ] `sonraki` zinciri: osman-cihan → lamina-garden → delete-ead-core → luxury-pawn-shop → osman-cihan.
- [ ] Doğrula: derleme `dist/projeler/osman-cihan/index.html` ve `dist/en/projeler/osman-cihan/index.html` üretir.

### Task 4: Ana sayfa müşteri diline

**Files:**
- Modify: `src/components/ana/Projeler.astro`, `src/styles/style.css` (`.proje-grid`)
- Modify: `src/components/ana/Hero.astro`, `src/components/ana/Hakkimda.astro`
- Modify: `src/components/ana/Deneyim.astro`, `src/components/ana/Yetenekler.astro`, `src/components/ana/Hizmetler.astro`

- [ ] Projeler: osmancihan.com geniş kart (01, `data-sayfa="/projeler/osman-cihan/"`); La'mina, Delete, Pawn Shop küçük kart (02–04). `.proje-grid` 1025 px üstünde `repeat(3, 1fr)`; altı değişmez (tek sütun).
- [ ] Hero: "Teklif Al" `btn-dolu` ve ilk sırada, "Projelerimi Gör" `btn-cerceve`; "CV İndir" hero'dan çıkar.
- [ ] Hakkımda: "CV İndir" butonu detay kutularının altına (aynı `download` bağlantısı, `data-tr`/`data-en`).
- [ ] Deneyim: Work and Travel kartı çıkar; "Mar 2026" kartı görünür üçlüye girer (`eski` sınıfı kalkar); düğme metni "Önceki yıllar: 2024 – 2025 ↓" / "Earlier years: 2024 – 2025 ↓". SEOEVİM kartındaki iç mimarlık cümlesi: site yayında, SEO/GEO sürüyor, vakaya bağlantı.
- [ ] Yetenekler: mevcut etiketler müşteri başlıklarıyla (SEO & GEO · Google Ads · Web siteleri · Yazılım & veri · Oyun & uygulama · Yapay zekâ); yeni yetenek eklenmez, yalnızca sitede kanıtı olanlar (Astro, GA4, Schema.org) etiket olur.
- [ ] Hizmetler SEO kartı: "sağlık, mobilya ve iç mimarlık".
- [ ] Doğrula: Task 6.

### Task 5: Blog metinleri, llms.txt, site haritası

**Files:**
- Modify: `src/layouts/BlogListe.astro` (METIN.baslik, aciklama, giris), `src/pages/feed.xml.js` (kanal başlığı ve açıklaması)
- Create: `src/pages/llms.txt.js` (`GET()`; YAZILAR ve VAKALAR'dan)
- Modify: `src/pages/sitemap.xml.js` (`/` ve proje sayfalarının lastmod'u `2026-12-22`)

**Interfaces:**
- Consumes: `YAZILAR`, `yaziUrl`, `SITE` (`src/data/yazilar.js`), `VAKALAR` (`src/data/vakalar.js`).

- [ ] Blog başlığı TR "Blog: SEO, Google Ads ve Web Siteleri Üzerine Notlar", EN "Blog: Notes on SEO, Google Ads and Websites"; açıklamalar işletmelere.
- [ ] `llms.txt`: `# Erdi Öcal`, `> ` özet, `## Hizmetler`, `## Vaka çalışmaları` (her vaka: `[baslik](url): ozet.tr`), `## Yazılar`, `## İletişim`; yanıt `text/plain; charset=utf-8`.
- [ ] Doğrula: `dist/llms.txt` UTF-8, beş vaka/yazı bağlantısı doğru.

### Task 6: Derleme ve tarayıcı doğrulaması

- [ ] `npm ci && npm run build` hatasız.
- [ ] `dist/en/index.html` ve `dist/en/projeler/osman-cihan/index.html` görünür metninde yeni Türkçe cümle yok.
- [ ] `npm run preview` + tarayıcı: TR/EN ana sayfa (1440, 1100, 375 px), yeni vaka sayfası, konsolda preload uyarısı yok, hata yok.
- [ ] Bulgular düzeltilir, ekran görüntüsüyle raporlanır.
