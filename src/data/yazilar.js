// Blog yazılarının tek kaynağı. Yazı sayfaları (BlogYazisi), /blog/ listesi, ana sayfadaki
// "Keşifler" kartları, feed.xml ve sitemap.xml bu listeden üretilir.
// Yeni yazı: buraya bir kayıt ekle + src/pages/blog/<slug>.astro sayfasını oluştur.
// Yazının içeriği ana sayfadaki modalda da gösterilecekse public/app.js → yazilar['<slug>'] eklenir;
// eklenmezse kart doğrudan yazı sayfasına gider.

import { SITE } from '../lib/dil.js';
export { SITE };

export const YAZILAR = [
  {
    // Müşteri odaklı ilk yazı: aranacak kişi işletme sahibi, yazılımcı değil
    slug: 'google-ads-hatalari',
    yayin: '2026-12-07',
    anahtar: 'Google Ads, geniş eşleme, negatif anahtar kelime, dönüşüm takibi, küçük işletme reklam',
    aciklama: "Küçük işletmelerin Google Ads'te bütçesini en çok yiyen 5 hata: geniş eşleme, negatif kelime eksikliği, yanlış açılış sayfası, dönüşüm takibi ve konum ayarı. Mobilya ve iç mimarlık örnekleriyle.",
    tr: {
      kategori: 'Google Ads', tarih: 'Aralık 2026',
      baslik: "Küçük İşletmelerin Google Ads'te Yaptığı 5 Hata",
      ozet: 'Mobilya ve iç mimarlık firmaları için kampanya kurarken en sık gördüğüm hata geniş eşleme. Bütçeyi en çok yiyen beş ayar ve nasıl düzeltileceği.',
      etiketler: ['Google Ads', 'Reklam', 'Küçük İşletme'],
    },
    en: {
      kategori: 'Google Ads', tarih: 'December 2026',
      baslik: '5 Google Ads Mistakes Small Businesses Make',
      ozet: 'The mistake I see most when setting up campaigns for furniture and interior design businesses is broad match. Five settings that eat the most budget, and how to fix them.',
      etiketler: ['Google Ads', 'Advertising', 'Small Business'],
    },
  },
  {
    slug: 'astro-gecisi',
    yayin: '2026-12-04',
    anahtar: 'Astro, Statik Site, Performans, Vercel',
    // Arama sonucu / meta açıklaması (TR)
    aciklama: "Elle yazılmış HTML sayfalarından ve yardımcı betiklerden oluşan portfolyomu, görünümü bozmadan Astro'ya nasıl taşıdım: bileşenler, ortak layout, veriden üretilen sayfalar ve derleme ayarları.",
    tr: {
      kategori: 'Frontend', tarih: 'Aralık 2026',
      baslik: "Statik HTML'den Astro'ya: Portfolyoyu Bozmadan Taşımak",
      ozet: "Kendi yazdığım yarım statik site üreticisini bırakıp Astro'ya geçtim: bileşenler, ortak layout, veriden üretilen sayfalar ve korunan performans ayarları.",
      etiketler: ['Astro', 'Statik Site', 'Performans'],
    },
    en: {
      kategori: 'Frontend', tarih: 'December 2026',
      baslik: 'From Static HTML to Astro: Migrating a Portfolio Without Breaking It',
      ozet: 'I dropped my homemade half-a-static-site-generator for Astro: components, a shared layout, data-driven pages and the performance work kept intact.',
      etiketler: ['Astro', 'Static Site', 'Performance'],
    },
  },
  {
    slug: 'react-vs-vanilla',
    yayin: '2026-03-01',
    anahtar: 'React, JavaScript, Performans',
    aciklama: "Her projeye React eklemek doğru mu? Vanilla JS'in hâlâ parlak olduğu senaryolar ve framework seçim kriterleri.",
    tr: {
      kategori: 'Frontend', tarih: 'Mart 2026',
      baslik: 'React vs Vanilla JS: Ne Zaman Hangisi?',
      ozet: "Her projeye React eklemek doğru mu? Vanilla JS'in hâlâ parlak olduğu senaryolar ve framework seçim kriterleri.",
      etiketler: ['React', 'JavaScript', 'Performans'],
    },
    en: {
      kategori: 'Frontend', tarih: 'March 2026',
      baslik: 'React vs Vanilla JS: When to Use Which?',
      ozet: 'Is adding React to every project the right call? Scenarios where Vanilla JS still shines and framework selection criteria.',
      etiketler: ['React', 'JavaScript', 'Performance'],
    },
  },
  {
    slug: 'css-xray-efekti',
    yayin: '2026-02-01',
    anahtar: 'CSS, Canvas, Animasyon',
    aciklama: 'Bu portfolyödeki hover efektinin perde arkası: mask-image, canvas ve radial-gradient ile sinematik bir deneyim oluşturmak.',
    tr: {
      kategori: 'CSS', tarih: 'Şubat 2026',
      baslik: 'CSS Mask ile X-Ray Efekti Nasıl Yapılır?',
      ozet: 'Bu portfolyödeki hover efektinin perde arkası: mask-image, canvas ve radial-gradient ile sinematik bir deneyim oluşturmak.',
      etiketler: ['CSS', 'Canvas', 'Animasyon'],
    },
    en: {
      kategori: 'CSS', tarih: 'February 2026',
      baslik: 'How to Create an X-Ray Effect with CSS Mask?',
      ozet: "Behind the scenes of this portfolio's hover effect: creating a cinematic experience with mask-image, canvas, and radial-gradient.",
      etiketler: ['CSS', 'Canvas', 'Animation'],
    },
  },
  {
    slug: 'vercel-deploy',
    yayin: '2025-12-01',
    guncelleme: '2026-12-04',
    anahtar: 'Vercel, CI/CD, GitHub',
    aciklama: 'GitHub entegrasyonu, custom domain ayarları ve otomatik CI/CD pipeline kurulumunu sıfırdan anlatıyorum.',
    tr: {
      kategori: 'DevOps', tarih: 'Aralık 2025',
      baslik: 'Vercel ile Ücretsiz Deploy: Adım Adım Rehber',
      ozet: 'GitHub entegrasyonu, custom domain ayarları ve otomatik CI/CD pipeline kurulumunu sıfırdan anlatıyorum.',
      etiketler: ['Vercel', 'CI/CD', 'GitHub'],
    },
    en: {
      kategori: 'DevOps', tarih: 'December 2025',
      baslik: 'Free Deployment with Vercel: Step-by-Step Guide',
      ozet: 'I explain GitHub integration, custom domain settings, and automatic CI/CD pipeline setup from scratch.',
      etiketler: ['Vercel', 'CI/CD', 'GitHub'],
    },
  },
].sort((a, b) => b.yayin.localeCompare(a.yayin)); // en yeni önce

export const yaziBul = (slug) => {
  const y = YAZILAR.find((x) => x.slug === slug);
  if (!y) throw new Error(`yazilar.js içinde "${slug}" yok`);
  return y;
};

export const yaziUrl = (slug) => `${SITE}/blog/${slug}/`;
export const sonDegisiklik = (y) => y.guncelleme ?? y.yayin;

// Yazarın kimliği: ana sayfadaki Person şemasıyla aynı @id, böylece arama motorları ikisini tek kişi sayar.
export const YAZAR = { '@type': 'Person', '@id': `${SITE}/#kisi`, name: 'Erdi Öcal', url: `${SITE}/` };
export const BLOG_ID = { tr: `${SITE}/blog/#blog`, en: `${SITE}/en/blog/#blog` };
