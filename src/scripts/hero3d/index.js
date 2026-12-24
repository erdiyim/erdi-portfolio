// Hero 3D yükleyicisi (küçük): önce sabit görsel görünür, sahne yalnızca uygun cihazda ve sayfa bittikten sonra iner.
// Telefon, veri tasarrufu, zayıf donanım ya da ekran kartı hızlandırması yoksa sabit görsel kalır, three.js hiç inmez.
// "Hareketi azalt" açıksa kendiliğinden başlamaz; ziyaretçi isterse düğmeyle oynatır. Aynı düğme hareketi durdurur
// (WCAG 2.2.2: kendiliğinden başlayan sürekli hareket durdurulabilmeli).
const kutu = document.getElementById('heroSahne');
const dugme = document.getElementById('heroHareket');
const metin = document.documentElement.lang === 'en'
  ? { oynat: 'Play 3D', durdur: 'Pause motion' }
  : { oynat: '3D’yi oynat', durdur: 'Hareketi durdur' };

function uygunMu() {
  if (!matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)').matches) return false;
  if (navigator.connection?.saveData) return false;
  if ((navigator.hardwareConcurrency || 8) < 4 || (navigator.deviceMemory || 8) < 4) return false;
  // failIfMajorPerformanceCaveat: ekran kartı yerine işlemciyle çizilecekse bağlam verilmez
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}

let sahne = null, yukleniyor = false;

function dugmeYaz(oynuyor) {
  dugme.dataset.durum = oynuyor ? 'oynuyor' : 'durdu';
  dugme.querySelector('span').textContent = oynuyor ? metin.durdur : metin.oynat;
}

async function yukle() {
  if (sahne || yukleniyor) return;
  yukleniyor = true;
  try {
    const m = await import('./hareket.js');
    sahne = await m.baslat(kutu, { kapaninca: () => { sahne = null; dugme.hidden = true; } });
    if (sahne) dugmeYaz(true); else dugme.hidden = true;
  } catch { /* inmezse sabit görsel zaten yerinde; düğme yeniden denemeye yarar */ }
  yukleniyor = false;
}

function hazirla() {
  if (!uygunMu()) return;
  dugmeYaz(false);
  dugme.hidden = false;
  dugme.addEventListener('click', () => {
    if (!sahne) { yukle(); return; }
    dugmeYaz(sahne.duraklatDevam());
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) yukle();
}

if (kutu && dugme) {
  const bosta = () => ('requestIdleCallback' in window ? requestIdleCallback(hazirla, { timeout: 2500 }) : setTimeout(hazirla, 600));
  if (document.readyState === 'complete') bosta();
  else addEventListener('load', bosta, { once: true });
}
