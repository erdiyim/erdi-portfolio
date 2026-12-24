// Hero sabit görseli: <img> (Hero.astro) ve ön yükleme (AnaSayfa.astro) birebir aynı değerleri kullanmalı.
// sizes, hero.css → .hero-sahne genişliğiyle aynı kuralı izler.
export const HERO_GORSEL = {
  src: '/img/hero/form-1200.webp',
  srcset: '/img/hero/form-480.webp 480w, /img/hero/form-800.webp 800w, /img/hero/form-1200.webp 1200w',
  sizes: '(max-width: 960px) min(104vw, 50vh), min(60vw, 104vh)',
};
