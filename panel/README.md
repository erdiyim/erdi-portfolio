# Mesaj paneli (panel.erdiocal.com)

İletişim formundan gelen mesajları saklar ve giriş yapınca listeler. Site Vercel'de; panel Türkticaret
hostingindeki (cPanel, PHP + MySQL) `panel.erdiocal.com` alt alan adında çalışır. Astro bu klasörü derlemez,
Vercel'e gitmez.

Mail bildirimi EmailJS ile ayrıca gidiyor. Form iki yere birden gönderir: EmailJS (mail) ve
`/api/mesaj.php` (kayıt). Biri çalışmazsa diğeri yine de çalışır.

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `api/mesaj.php` | Formun JSON gönderdiği uç nokta. CORS yalnızca erdiocal.com; bal küpü, uzunluk sınırı, 10 dakikada 5 mesaj sınırı. |
| `index.php` | Giriş ekranı ve mesaj listesi (filtre, arama, sayfalama, okundu, sil, yanıtla). |
| `islem.php` | Okundu / okunmadı / sil / tümünü okundu (POST + CSRF). |
| `kurulum.php` | Tek seferlik: tabloları kurar, yönetici hesabını açar. **Kurulumdan sonra sunucudan silinir.** |
| `cikis.php` | Oturumu kapatır. |
| `inc/ortak.php` | Ayarlar, veritabanı, oturum, CSRF, tablolar. |
| `config.ornek.php` | Ayar şablonu. Sunucuda `config.php` olarak kopyalanıp doldurulur; **repoya girmez**. |

## Kurulum (bir kez)

1. **Alt alan adı:** Türkticaret cPanel'i alt alan adı eklemeye izin vermiyor; Türkticaret Müşteri Paneli →
   Hosting → Yönet → erdiocal.com → İşlemler → **Subdomainler** üzerinden `panel` eklenir, kök dizin
   `panel.erdiocal.com` (public_html dışında).
   Ardından Türkticaret **DNS Yönetimi**'nde `panel` için A kaydı → hostingin IP'si (detay sayfasında yazar).
   **erdiocal.com'un kendi A kaydı Vercel'de (216.198.79.1) kalmalı; her işlemden sonra kontrol et.**
2. **cPanel → SSL/TLS Certificates (Wizard):** yalnızca `panel.erdiocal.com` seçilip **Let's Encrypt** ile
   ücretsiz sertifika alınır; süresi dolmadan 30 gün önce kendiliğinden yenilenir.
3. **cPanel → Manage My Databases:** bir veritabanı ve kullanıcı oluştur, kullanıcıya veritabanında
   ALL PRIVILEGES ver.
4. Bu klasördeki dosyaları belge köküne yükle (`config.ornek.php` dahil, README hariç). Sunucuda cPanel'in
   yazdığı bir `.htaccess` varsa üzerine yazma: bu dosyadaki kuralları en üste koy, cPanel'in
   `# BEGIN cPanel-generated ... # END` bloğunu altında bırak.
5. **cPanel → Dosya Yöneticisi:** `config.ornek.php` dosyasını `config.php` adıyla kopyala, düzenle:
   veritabanı adı/kullanıcısı/şifresi, `ip_tuzu` (rastgele uzun metin), `kurulum_anahtari` (geçici).
6. Tarayıcıda `https://panel.erdiocal.com/kurulum.php` → kurulum anahtarı + kullanıcı adı + şifre (en az 10).
7. `kurulum.php` dosyasını sunucudan **sil**.
8. `https://panel.erdiocal.com/` → giriş.

## Güvenlik notları

- Şifreler `password_hash` ile saklanır; giriş 15 dakikada 5 hatalı denemede kilitlenir.
- IP adresleri açık saklanmaz, `ip_tuzu` ile özetlenir (yalnızca spam ve deneme sınırı için).
- Oturum çerezi Secure + HttpOnly + SameSite=Strict; tüm değişiklikler POST + CSRF.
- `config.php`, `inc/` ve belge dosyaları `.htaccess` ile dışarıya kapalı; panel `noindex`.

## Taşınabilirlik

Hosting 25 Mart 2027'ye kadar ücretsiz. Başka bir PHP + MySQL sunucusuna taşımak için dosyaları kopyala,
veritabanını cPanel → phpMyAdmin → Dışa Aktar ile al, yeni sunucuda içe aktar ve `config.php`'yi güncelle.
Formdaki adres `public/app.js` → `PANEL_API` sabitinde.
