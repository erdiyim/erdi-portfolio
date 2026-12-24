// Hero 3D: fare takibi, açılış taraması, kaydırınca ayrılma ve kare hızı denetimi.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BASLANGIC_ANI, sahneKur } from './sahne.js';

gsap.registerPlugin(ScrollTrigger);

const ORANLAR = [1.75, 1.35, 1, 0.75]; // çözünürlük basamakları (piksel oranı)
const yumusak = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Kare hızından bağımsız yumuşak yaklaşma (lerp)
const yaklas = (deger, hedef, hiz, dt) => deger + (hedef - deger) * (1 - Math.exp(-hiz * dt));

// Kurulum adımları arasında tarayıcıya sıra ver: tıklama ve kaydırma beklemesin
const nefes = () => new Promise((o) => { setTimeout(o, 0); });

/** Sahneyi kurar. Kurulamazsa null; kurulursa { duraklatDevam } döner. */
export async function baslat(kutu, { kapaninca }) {
  const tuval = document.createElement('canvas');
  tuval.className = 'hero-tuval';
  tuval.setAttribute('aria-hidden', 'true');

  let basamak = ORANLAR.findIndex((o) => o <= Math.max(1, devicePixelRatio || 1));
  if (basamak < 0) basamak = 2;
  let boyut = kutu.clientWidth;
  let sahne;
  await nefes();
  try {
    sahne = sahneKur(tuval, { boyut, oran: ORANLAR[basamak] });
    await nefes();
    await sahne.hazirla();
  } catch { return null; }
  const { u } = sahne;
  kutu.append(tuval);

  // --- Girdi: fare pencere genelinde izlenir, sahne birimine çevrilir (merkez 0, yarım kenar 0.5) ---
  const fare = { x: 0, y: 0, ekranX: 0, ekranY: 0, var: false };
  let kutuX = 0, kutuY = 0;
  const yer = () => {
    const r = kutu.getBoundingClientRect();
    kutuX = r.left + r.width / 2;
    kutuY = r.top + r.height / 2;
  };
  const fareOlayi = (e) => {
    if (e.pointerType === 'touch') return;
    fare.ekranX = e.clientX; fare.ekranY = e.clientY; fare.var = true;
  };
  const fareGitti = () => { fare.var = false; };
  addEventListener('pointermove', fareOlayi, { passive: true });
  document.documentElement.addEventListener('pointerleave', fareGitti);

  // --- Durum ---
  const cikis = { p: 0 };
  const giris = { bant: -2, hiz: 0 };
  // Yay: hedefe hafif atalet ve sönümle gider, keskin durmaz
  const donX = { v: 0, d: 0 }, donY = { v: 0, d: 0 };
  const yay = (s, hedef, dt) => { s.v += ((hedef - s.d) * 22 - s.v * 6.2) * dt; s.d += s.v * dt; };
  let zaman = BASLANGIC_ANI, gecen = 0, guc = 0, kapandi = false, calisiyor = false, ekranda = false, durduruldu = false;

  function kare(simdi, dtMs) {
    const dt = Math.min(dtMs, 50) / 1000;
    gecen += dt * giris.hiz;
    zaman = BASLANGIC_ANI + gecen;
    yer();
    fare.x = (fare.ekranX - kutuX) / boyut;
    fare.y = -(fare.ekranY - kutuY) / boyut;

    // Maske: forma yaklaşınca yumuşakça açılır, uzaklaşınca daha yavaş kapanır
    const yakin = fare.var ? 1 - yumusak(0.40, 0.60, Math.hypot(fare.x, fare.y)) : 0;
    if (guc < 0.01 && yakin > 0) u.uFare.value.set(fare.x, fare.y);
    guc = yaklas(guc, yakin, yakin > guc ? 3.6 : 2.2, dt);
    u.uGuc.value = guc;
    u.uFare.value.x = yaklas(u.uFare.value.x, fare.x, 6.5, dt);
    u.uFare.value.y = yaklas(u.uFare.value.y, fare.y, 6.5, dt);

    const hx = fare.var ? Math.max(-1, Math.min(1, fare.x)) : 0, hy = fare.var ? Math.max(-1, Math.min(1, fare.y)) : 0;
    u.uIsik.value.x = yaklas(u.uIsik.value.x, hx, 1.8, dt);
    u.uIsik.value.y = yaklas(u.uIsik.value.y, hy, 1.8, dt);
    yay(donY, hx * 0.42, dt);
    yay(donX, -hy * 0.30, dt);

    const p = cikis.p;
    u.uBant.value = giris.bant;
    u.uCikis.value = yumusak(0.04, 0.78, p);
    u.uOpaklik.value = 1 - yumusak(0.62, 0.95, p);
    sahne.ciz({
      zaman,
      donX: donX.d + 0.06 * Math.sin(gecen * 0.19) - p * 0.75,
      donY: donY.d + 0.17 * Math.sin(gecen * 0.23) + p * 0.55,
      donZ: p * 0.18,
      y: 0,
      z: p * 0.75, // kaydırınca kameraya doğru süzülür
      telAcik: guc > 0.004 || p > 0.03 || giris.bant > -1.5,
    });
    kutu.style.setProperty('--ayrilma', p.toFixed(3));
    if (dtMs > 0 && dtMs < 250) denetle(dtMs);
  }

  // --- Kare hızı denetimi: önce çözünürlük düşer, yetmezse sabit görsele dönülür ---
  let adet = 0, toplam = 0, isinma = 20;
  function denetle(ms) {
    if (isinma > 0) { isinma--; return; }
    toplam += ms;
    if (++adet < 45) return;
    const ort = toplam / adet;
    adet = 0; toplam = 0;
    if (ort < 19.5) return;
    if (basamak < ORANLAR.length - 1) { sahne.boyutla(boyut, ORANLAR[++basamak]); isinma = 10; } else if (ort > 30) kapat();
  }

  const dondur = (simdi, dt) => kare(simdi, dt);
  // Yalnızca ekrandayken ve ziyaretçi durdurmadıysa çizer
  function guncelle() {
    const acik = ekranda && !durduruldu && !kapandi;
    if (acik === calisiyor) return;
    calisiyor = acik;
    if (acik) { isinma = 10; gsap.ticker.add(dondur); } else gsap.ticker.remove(dondur);
  }
  function kapat() {
    if (kapandi) return;
    kapandi = true;
    guncelle();
    kutu.classList.remove('canli');
    removeEventListener('pointermove', fareOlayi);
    document.documentElement.removeEventListener('pointerleave', fareGitti);
    gozlemci.disconnect(); boyutGozlemci.disconnect(); tetik?.kill();
    setTimeout(() => { tuval.remove(); sahne.kapat(); }, 700);
    kapaninca();
  }
  tuval.addEventListener('webglcontextlost', kapat);

  // Ekran dışındayken hiç çizme
  const gozlemci = new IntersectionObserver(([g]) => { ekranda = g.isIntersecting; guncelle(); });
  const boyutGozlemci = new ResizeObserver(() => {
    const yeni = kutu.clientWidth;
    if (!yeni || yeni === boyut) return;
    boyut = yeni;
    sahne.boyutla(boyut, ORANLAR[basamak]);
    // Boyut değişince tuval silinir: hareket durdurulmuşsa aynı kareyi bir kez yeniden çiz
    if (!calisiyor) kare(0, 0);
  });

  // Kaydırma: hero ekrandan çıkarken cam alttan yukarı tel kafese çözülür ve sahneden ayrılır
  // ("hareketi azalt" açıksa bu büyük hareket yapılmaz, sahne yerinde dönerek kalır)
  const tetik = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : ScrollTrigger.create({
    trigger: '#ana-ekran', start: 'top top', end: 'bottom 12%',
    animation: gsap.to(cikis, { p: 1, ease: 'none' }), scrub: 0.7,
  });

  // İlk kare sabit görselle aynı an: önce çiz, sonra geçiş yap
  await nefes();
  sahne.ciz({ zaman, donX: 0, donY: 0, donZ: 0, y: 0, z: 0, telAcik: false });
  requestAnimationFrame(() => {
    kutu.classList.add('canli');
    boyutGozlemci.observe(kutu);
    gozlemci.observe(kutu);
    gsap.to(giris, { hiz: 1, duration: 2, delay: 0.7, ease: 'sine.in' });
    // Açılışta tek tarama: yüzeyin altındaki tel kafes bir kez görünüp kapanır
    gsap.fromTo(giris, { bant: -0.75 }, { bant: 1.05, duration: 2.6, delay: 0.5, ease: 'sine.inOut', onComplete: () => { giris.bant = -2; } });
  });

  return { duraklatDevam() { durduruldu = !durduruldu; guncelle(); return !durduruldu; } };
}
