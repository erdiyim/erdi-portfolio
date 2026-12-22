// ==========================================
// -1. SAYFA YENİLEMEDE EN YUKARI + SCROLL KİLİDİ
// ==========================================
window.scrollTo(0, 0);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// ==========================================
// LENIS SMOOTH SCROLL
// ==========================================
let lenis;
// Dokunmatik ekranda Lenis kaydırmayı yumuşatmıyor (syncTouch kapalı) ama her karede
// rAF döngüsü ve zorunlu yeniden düzenleme (forced reflow) maliyeti çıkarıyordu: orada başlatma.
const dokunmatik = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
if (typeof Lenis !== 'undefined' && !dokunmatik) {
    // Lenis kurulurken sayfa yüksekliğini (scrollHeight) ölçüyor. Betik ilk çizimden önce çalıştığı için
    // bu ölçüm tüm sayfanın düzenini erkenden hesaplatıyordu. İlk kare çizildikten sonra kuruyoruz
    // (rAF içindeki setTimeout o karenin çiziminden sonra çalışır, düzen o anda hazırdır).
    // Kurulana kadar lenis undefined: kullanan yerler zaten "if (lenis)" ile yerel kaydırmaya düşüyor.
    requestAnimationFrame(() => setTimeout(() => {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            touchMultiplier: 2,
            infinite: false
        });

        function lenisRaf(time) {
            lenis.raf(time);
            requestAnimationFrame(lenisRaf);
        }
        requestAnimationFrame(lenisRaf);
    }, 0));
}

// ==========================================
// ANALİTİK OLAY YARDIMCISI
// ==========================================
// Olay yalnızca çerez onayı verilip Google Analytics yüklendiyse gönderilir. Onay yokken dataLayer'a hiçbir şey
// yazılmaz: sonradan onay verilirse önceki olaylar geriye dönük gönderilmesin.
function olayGonder(ad, parametreler) {
    if (!window.analitikYuklendi || typeof window.gtag !== 'function') return;
    window.gtag('event', ad, parametreler || {});
}

// E-posta bağlantısı tıklamaları (iletişim bölümü, gizlilik metni vb.)
document.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (link) olayGonder('contact', { method: 'email' });
});

// ==========================================
// MODAL FOCUS TRAP YARDIMCISI
// ==========================================
function focusTrapKur(modalEl) {
    const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
    function handler(e) {
        if (e.key !== 'Tab') return;
        const focusable = modalEl.querySelectorAll(FOCUSABLE);
        if (focusable.length === 0) return;
        const ilk = focusable[0];
        const son = focusable[focusable.length - 1];
        if (e.shiftKey) {
            if (document.activeElement === ilk) { e.preventDefault(); son.focus(); }
        } else {
            if (document.activeElement === son) { e.preventDefault(); ilk.focus(); }
        }
    }
    return {
        aktif: () => { document.addEventListener('keydown', handler); const f = modalEl.querySelector(FOCUSABLE); if (f) f.focus(); },
        deaktif: () => { document.removeEventListener('keydown', handler); }
    };
}

// ==========================================
// 0. DİL DESTEĞİ (TR/EN)
// ==========================================
// Her dilin kendi adresi var (TR: /, EN: /en/); sayfa o dilde derlenmiş gelir.
// Dil <html lang>'dan okunur; düğme, <link rel="alternate" hreflang> ile verilen diğer dildeki sayfaya gider.
const DilYoneticisi = (() => {
    const aktifDil = document.documentElement.lang === 'en' ? 'en' : 'tr';

    function dilDegistir() {
        const hedef = aktifDil === 'tr' ? 'en' : 'tr';
        const alternatif = document.querySelector(`link[rel="alternate"][hreflang="${hedef}"]`);
        try { localStorage.setItem('dil', hedef); } catch (e) {}
        if (alternatif) window.location.href = new URL(alternatif.href).pathname + window.location.hash;
    }

    function aktif() { return aktifDil; }

    function baslat() {
        try { localStorage.setItem('dil', aktifDil); } catch (e) {}
        const dilBtn = document.getElementById('dilBtn');
        const dilBtnMobil = document.getElementById('dilBtnMobil');
        if (dilBtn) dilBtn.addEventListener('click', dilDegistir);
        if (dilBtnMobil) dilBtnMobil.addEventListener('click', dilDegistir);
    }

    return { dilDegistir, aktif, baslat };
})();

// ==========================================
// 0.5 TEMA DESTEĞİ (DARK/LIGHT)
// ==========================================
const TemaYoneticisi = (() => {
    let aktifTema = localStorage.getItem('tema') || 'dark';

    function uygula(tema) {
        aktifTema = tema;
        localStorage.setItem('tema', tema);
        // Geçiş sırasında tüm transitionları devre dışı bırak
        document.documentElement.classList.add('tema-gecis');
        document.documentElement.setAttribute('data-theme', tema);
        // Bir frame sonra transitionları geri aç
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.documentElement.classList.remove('tema-gecis');
            });
        });
    }

    function degistir() {
        uygula(aktifTema === 'dark' ? 'light' : 'dark');
    }

    function baslat() {
        // Butonları bağla
        const temaBtn = document.getElementById('temaBtn');
        const temaBtnMobil = document.getElementById('temaBtnMobil');
        if (temaBtn) temaBtn.addEventListener('click', degistir);
        if (temaBtnMobil) temaBtnMobil.addEventListener('click', degistir);

        // Başlangıç temasını uygula
        uygula(aktifTema);
    }

    return { uygula, degistir, aktif: () => aktifTema, baslat };
})();

// Sayfa yüklenince dil ve tema sistemini başlat
document.addEventListener('DOMContentLoaded', () => { DilYoneticisi.baslat(); TemaYoneticisi.baslat(); });

// ==========================================
// 0.6 CANLI SAAT
// ==========================================
(() => {
    const saatEl = document.getElementById('saatDeger');
    if (!saatEl) return;

    function guncelle() {
        const simdi = new Date();
        const saat = simdi.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const gun = simdi.getDate();
        const aylar = DilYoneticisi.aktif() === 'tr'
            ? ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara']
            : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        const ay = aylar[simdi.getMonth()];
        saatEl.textContent = `${saat} · ${gun} ${ay}`;
    }

    guncelle();
    setInterval(guncelle, 10000); // her 10 saniyede güncelle
})();

// ==========================================
// 1. SAYFA BAŞLANGICI
// ==========================================
// Açılış ekranı kaldırıldı: site doğrudan açılır.
// (setTimeout: ağır motorlar bu dosyanın ilerisinde tanımlanıyor, önce onlar kaydolsun)
setTimeout(() => {
    if (typeof window._baslatAgirMotorlar === 'function') window._baslatAgirMotorlar();
    document.getElementById('navbar').classList.add('gorunur');
    document.querySelectorAll('#ana-ekran .anim').forEach(el => el.classList.add('gorunur'));
}, 0);

// ==========================================
// 2. LETTER GLITCH MOTORU (Framer tarzı)
// ==========================================
// Lazy: boot bitene kadar başlamaz
window._agirMotorlar = window._agirMotorlar || [];
window._agirMotorlar.push(function glitchMotorBaslat() {
    // Mobilde glitch motorunu devre dışı bırak (performans). matchMedia, innerWidth'in aksine düzen hesaplatmaz.
    if (matchMedia('(max-width: 767.98px)').matches) return;
    const canvas = document.getElementById('glitchTuvali');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const CHAR_W = 10;
    const CHAR_H = 18;
    const GLITCH_SPEED = 50; // ms
    const GLITCH_AMOUNT = 0.06; // her güncelleme'de %6 harf değişir

    const lettersAndSymbols = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*(){}[]<>/=+;:'.split('');

    let cols, rows, grid;
    let animId;

    function randomChar() {
        return lettersAndSymbols[Math.floor(Math.random() * lettersAndSymbols.length)];
    }

    // HSL → RGB dönüşümü (arka plan parçacıklarıyla senkron renk)
    function hslToRgb(h, s, l) {
        h /= 360; s /= 100; l /= 100;
        let r, g, b;
        if (s === 0) { r = g = b = l; } else {
            const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1/6) return p + (q - p) * 6 * t; if (t < 1/2) return q; if (t < 2/3) return p + (q - p) * (2/3 - t) * 6; return p; };
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1/3);
        }
        return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    }

    // Arka plan parçacıklarıyla aynı hue'yu kullanarak renk üret
    function randomColor() {
        // window.hue parçacık motorundan gelecek
        const currentHue = (window._particleHue || 255) % 360;
        const variants = [
            [currentHue, 100, 60],    // ana renk
            [currentHue, 80, 50],     // koyu
            [currentHue, 100, 70],    // açık
            [currentHue + 10, 90, 55],// hafif kayma
            [currentHue - 10, 85, 45],// ters kayma
            [currentHue, 60, 80],     // soluk/beyazımsı
            [currentHue, 100, 35],    // çok koyu
            [0, 0, 100],             // beyaz parlama
        ];
        const v = variants[Math.floor(Math.random() * variants.length)];
        return hslToRgb(v[0], v[1], v[2]);
    }
    function lerpColor(a, b, t) {
        return [
            Math.round(a[0] + (b[0] - a[0]) * t),
            Math.round(a[1] + (b[1] - a[1]) * t),
            Math.round(a[2] + (b[2] - a[2]) * t),
        ];
    }

    // Boyut ResizeObserver'dan gelir (aşağıda): offsetWidth okumak düzeni erkenden hesaplatıyordu.
    function initGrid(w, h) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        cols = Math.ceil(w / CHAR_W);
        rows = Math.ceil(h / CHAR_H);

        grid = [];
        for (let i = 0; i < rows; i++) {
            grid[i] = [];
            for (let j = 0; j < cols; j++) {
                const color = randomColor();
                grid[i][j] = {
                    char: randomChar(),
                    color: [...color],
                    targetColor: [...color],
                };
            }
        }
    }

    function updateGlitch() {
        const total = cols * rows;
        const changeCount = Math.max(1, Math.floor(total * GLITCH_AMOUNT));

        for (let n = 0; n < changeCount; n++) {
            const r = Math.floor(Math.random() * rows);
            const c2 = Math.floor(Math.random() * cols);
            grid[r][c2].char = randomChar();
            grid[r][c2].targetColor = randomColor();
        }
    }

    function renderGrid() {
        const w = canvas.width / dpr;
        const h = canvas.height / dpr;
        // Siyah arka plan (harfler net görünsün)
        ctx.fillStyle = zeminRengi;
        ctx.fillRect(0, 0, w, h);
        ctx.font = `${CHAR_H - 4}px 'JetBrains Mono', 'Courier New', monospace`;
        ctx.textBaseline = 'top';

        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const cell = grid[i][j];
                // Yumuşak renk geçişi
                cell.color = lerpColor(cell.color, cell.targetColor, 0.15);
                const [r, g, b] = cell.color;
                // Parlak ve net karakterler
                const brightness = (r + g + b) / (3 * 255);
                const alpha = 0.7 + brightness * 0.3;
                ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
                ctx.fillText(cell.char, j * CHAR_W, i * CHAR_H);
            }
        }

        // Hafif vignette (kenarları biraz koyulaştır)
        const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.8);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.25)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
    }

    // Zemin rengi temadan seçilir (getComputedStyle stil hesabını erkenden tetikliyordu); tema değişince yenilenir.
    // Değerler style.css'teki --renk-glitch-bg ile aynı tutulmalı.
    let zeminRengi = '#16161a';
    function zeminOku() {
        zeminRengi = document.documentElement.getAttribute('data-theme') === 'light' ? '#e8e8ea' : '#16161a';
    }
    zeminOku();
    new MutationObserver(zeminOku).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // Görünürlük IntersectionObserver'dan: her karede getBoundingClientRect okumuyoruz.
    let gorunur = false;
    new IntersectionObserver((girdiler) => { gorunur = girdiler[0].isIntersecting; }).observe(canvas);

    let lastGlitchTime = 0;
    function animate(timestamp) {
        animId = requestAnimationFrame(animate);

        // Henüz ölçülmediyse, viewport dışındaysa ya da sayfa kaydırılıyorsa render atla
        if (!grid || !gorunur || window._kaydiriliyor) return;

        if (timestamp - lastGlitchTime >= GLITCH_SPEED) {
            updateGlitch();
            lastGlitchTime = timestamp;
        }
        renderGrid();
    }

    // İlk ölçüm hemen, sonraki boyut değişiklikleri 200 ms bekletilerek (ızgara her seferinde yeniden kuruluyor)
    let resizeTimer, ilkOlcum = true;
    new ResizeObserver((girdiler) => {
        const kutu = girdiler[0].borderBoxSize[0];
        const w = Math.round(kutu.inlineSize), h = Math.round(kutu.blockSize);
        if (!w || !h) return;
        clearTimeout(resizeTimer);
        if (ilkOlcum) { ilkOlcum = false; initGrid(w, h); return; }
        resizeTimer = setTimeout(() => initGrid(w, h), 200);
    }).observe(canvas.parentElement);
    requestAnimationFrame(animate);
});

// ==========================================
// 3. X-RAY HOVER EFEKTİ (FRAMER TARZI)
// ==========================================
(() => {
    const portreKapsayici = document.getElementById('portreKapsayici');
    const katmanNormal = document.getElementById('katmanNormal');
    if (!portreKapsayici || !katmanNormal) return;

    const REVEAL_RADIUS = 130; // px
    let isHovering = false;
    let mouseX = 0, mouseY = 0;
    let currentX = 0, currentY = 0;
    let animFrame = null;

    function updateMask() {
        if (!isHovering) return;

        // Yumuşak takip (lerp)
        currentX += (mouseX - currentX) * 0.12;
        currentY += (mouseY - currentY) * 0.12;

        // Yumuşak kenarlı delik (keskin değil, gradient geçiş)
        const mask = `radial-gradient(circle ${REVEAL_RADIUS}px at ${currentX}px ${currentY}px, transparent 0%, transparent 35%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0.8) 70%, black 85%)`;
        katmanNormal.style.webkitMaskImage = mask;
        katmanNormal.style.maskImage = mask;

        animFrame = requestAnimationFrame(updateMask);
    }

    portreKapsayici.addEventListener('mouseenter', () => {
        isHovering = true;
        katmanNormal.style.transition = 'none';
        animFrame = requestAnimationFrame(updateMask);
    });

    portreKapsayici.addEventListener('mousemove', (e) => {
        const rect = portreKapsayici.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    });

    portreKapsayici.addEventListener('mouseleave', () => {
        isHovering = false;
        if (animFrame) cancelAnimationFrame(animFrame);

        // Fotoğrafı tekrar tam göster (küçülerek kapanış)
        let closeRadius = REVEAL_RADIUS;
        const closeX = currentX;
        const closeY = currentY;

        function closeAnim() {
            closeRadius -= 12;
            if (closeRadius <= 0) {
                katmanNormal.style.webkitMaskImage = 'none';
                katmanNormal.style.maskImage = 'none';
                return;
            }
            const mask = `radial-gradient(circle ${closeRadius}px at ${closeX}px ${closeY}px, transparent 0%, transparent 35%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0.8) 70%, black 85%)`;
            katmanNormal.style.webkitMaskImage = mask;
            katmanNormal.style.maskImage = mask;
            requestAnimationFrame(closeAnim);
        }
        requestAnimationFrame(closeAnim);
    });

    // Mobil dokunma desteği — yatay hareket X-ray açar, dikey scroll engellenmez
    let touchStartX = 0, touchStartY = 0, touchActive = false;

    portreKapsayici.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        touchActive = false;
    }, { passive: true });

    portreKapsayici.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        const dx = Math.abs(touch.clientX - touchStartX);
        const dy = Math.abs(touch.clientY - touchStartY);

        // Sadece yatay hareket baskınsa X-ray aç (dikey scroll engellenmez)
        if (!touchActive && dx > 10 && dx > dy * 1.5) {
            touchActive = true;
        }

        if (touchActive) {
            const rect = portreKapsayici.getBoundingClientRect();
            mouseX = touch.clientX - rect.left;
            mouseY = touch.clientY - rect.top;
            if (!isHovering) {
                isHovering = true;
                katmanNormal.style.transition = 'none';
                animFrame = requestAnimationFrame(updateMask);
            }
        }
    }, { passive: true });

    portreKapsayici.addEventListener('touchend', () => {
        touchActive = false;
        isHovering = false;
        if (animFrame) cancelAnimationFrame(animFrame);
        // Küçülerek kapat
        let closeRadius = REVEAL_RADIUS;
        const closeX = currentX, closeY = currentY;
        function closeTouchAnim() {
            closeRadius -= 15;
            if (closeRadius <= 0) {
                katmanNormal.style.webkitMaskImage = 'none';
                katmanNormal.style.maskImage = 'none';
                return;
            }
            const mask = `radial-gradient(circle ${closeRadius}px at ${closeX}px ${closeY}px, transparent 0%, transparent 35%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0.8) 70%, black 85%)`;
            katmanNormal.style.webkitMaskImage = mask;
            katmanNormal.style.maskImage = mask;
            requestAnimationFrame(closeTouchAnim);
        }
        requestAnimationFrame(closeTouchAnim);
    });
})();

// ==========================================
// 4. 3D AĞ & PARÇACIK MOTORU
// ==========================================
// Lazy: boot bitene kadar başlamaz
window._agirMotorlar.push(function parcacikMotorBaslat() {
// Mobilde parçacık motorunu devre dışı bırak (performans)
if (matchMedia('(max-width: 767.98px)').matches) return;
const tuval = document.getElementById('tuval');
const c = tuval.getContext('2d');
tuval.width = window.innerWidth;
tuval.height = window.innerHeight;

let fare = { x: null, y: null };
window.addEventListener('mousemove', (e) => { fare.x = e.x; fare.y = e.y; });
window.addEventListener('mouseout', () => { fare.x = undefined; fare.y = undefined; });

let hue = 255; // palet moru (#7f5af0 ≈ hsl 255)
let hueFaz = 0;
window._particleHue = hue;
const parcaciklar = [];
const PARCACIK_YOGUNLUK = 18000;
const BAGLANTI_MESAFE = 90;
const FARE_MESAFE = 150;

class Parcacik {
    constructor() {
        this.x = Math.random() * tuval.width;
        this.y = Math.random() * tuval.height;
        this.vx = (Math.random() - 0.5) * 1;
        this.vy = (Math.random() - 0.5) * 1;
        this.ovx = this.vx;
        this.ovy = this.vy;
        this.boyut = Math.random() * 1.8 + 0.5;
    }
    guncelle() {
        if (fare.x != null) {
            const dx = fare.x - this.x;
            const dy = fare.y - this.y;
            const dist = dx * dx + dy * dy;
            if (dist < FARE_MESAFE * FARE_MESAFE) {
                const d = Math.sqrt(dist);
                const f = (FARE_MESAFE - d) / FARE_MESAFE;
                this.vx += (dx / d) * f * 0.06;
                this.vy += (dy / d) * f * 0.06;
            } else {
                this.vx += (this.ovx - this.vx) * 0.06;
                this.vy += (this.ovy - this.vy) * 0.06;
            }
        } else {
            this.vx += (this.ovx - this.vx) * 0.06;
            this.vy += (this.ovy - this.vy) * 0.06;
        }
        this.vx *= 0.98;
        this.vy *= 0.98;
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > tuval.width) { this.vx *= -1; this.ovx *= -1; }
        if (this.y < 0 || this.y > tuval.height) { this.vy *= -1; this.ovy *= -1; }
    }
}

function parcacikOlustur() {
    parcaciklar.length = 0;
    const count = (tuval.width * tuval.height) / PARCACIK_YOGUNLUK;
    for (let i = 0; i < count; i++) parcaciklar.push(new Parcacik());
}

function render() {
    requestAnimationFrame(render);
    // Kaydırma sırasında çizme: tuval son karesinde kalır (bkz. KAYDIRMA SIRASINDA ARKA PLANI DURAKLAT)
    if (window._kaydiriliyor) return;
    c.clearRect(0, 0, tuval.width, tuval.height);
    hueFaz += 0.004; hue = 255 + 15 * Math.sin(hueFaz);
    window._particleHue = hue;
    // Not: eskiden burada her 5 karede :root'a --hue yazılıyordu; CSS'te kullanan yoktu ama
    // her yazım tüm sayfanın stilini yeniden hesaplatıyordu (~3 ms). Kaldırıldı.

    const len = parcaciklar.length;
    c.fillStyle = `hsla(${hue}, 100%, 60%, 0.7)`;
    for (let i = 0; i < len; i++) {
        const p = parcaciklar[i];
        p.guncelle();
        c.beginPath();
        c.arc(p.x, p.y, p.boyut, 0, 6.28);
        c.fill();
    }

    const maxDist = BAGLANTI_MESAFE * BAGLANTI_MESAFE;
    c.lineWidth = 0.6;
    c.beginPath();
    for (let i = 0; i < len; i++) {
        for (let j = i + 1; j < len; j++) {
            const dx = parcaciklar[i].x - parcaciklar[j].x;
            if (dx > BAGLANTI_MESAFE || dx < -BAGLANTI_MESAFE) continue;
            const dy = parcaciklar[i].y - parcaciklar[j].y;
            if (dy > BAGLANTI_MESAFE || dy < -BAGLANTI_MESAFE) continue;
            const dist = dx * dx + dy * dy;
            if (dist < maxDist) {
                c.moveTo(parcaciklar[i].x, parcaciklar[i].y);
                c.lineTo(parcaciklar[j].x, parcaciklar[j].y);
            }
        }
    }
    c.strokeStyle = `hsla(${hue}, 80%, 50%, 0.15)`;
    c.stroke();

    if (fare.x != null) {
        c.lineWidth = 1;
        c.beginPath();
        for (let i = 0; i < len; i++) {
            const dx = fare.x - parcaciklar[i].x;
            const dy = fare.y - parcaciklar[i].y;
            const dist = dx * dx + dy * dy;
            if (dist < 40000) {
                c.moveTo(fare.x, fare.y);
                c.lineTo(parcaciklar[i].x, parcaciklar[i].y);
            }
        }
        c.strokeStyle = `hsla(${hue}, 100%, 70%, 0.3)`;
        c.stroke();
    }
}

window.addEventListener('resize', () => {
    tuval.width = innerWidth;
    tuval.height = innerHeight;
    parcacikOlustur();
});
parcacikOlustur();
render();
});

// Ağır motorları başlat (boot bitince çağrılır — sıralı, kasma önlenir)
window._baslatAgirMotorlar = function() {
    const motorlar = window._agirMotorlar || [];
    window._agirMotorlar = [];
    let i = 0;
    function siradaki() {
        if (i < motorlar.length) {
            motorlar[i++]();
            requestAnimationFrame(siradaki);
        }
    }
    requestAnimationFrame(siradaki);
};

// ==========================================
// 6. NAVİGASYON
// ==========================================
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobilMenu = document.getElementById('mobil-menu');

window.addEventListener('scroll', () => { navbar.classList.toggle('scrolled', window.scrollY > 50); }, { passive: true });

// ==========================================
// KAYDIRMA SIRASINDA ARKA PLANI DURAKLAT
// ==========================================
// Sayfada backdrop-filter'lı ~44 cam yüzey var. Arkalarındaki parçacık tuvali, glitch tuvali ve aurora
// (body::before) her karede değişince her camın bulanıklığı her karede yeniden hesaplanıyor; kaydırırken
// kare düşüyordu. Kaydırma sürerken üçü de durur, son kaydırma olayından 150 ms sonra devam eder.
// Lenis yumuşak kaydırması da scroll olayı ürettiği için animasyon bitene kadar duraklı kalır.
window._kaydiriliyor = false;
(() => {
    let zamanlayici;
    const kok = document.documentElement;
    window.addEventListener('scroll', () => {
        if (!window._kaydiriliyor) { window._kaydiriliyor = true; kok.classList.add('kaydiriliyor'); }
        clearTimeout(zamanlayici);
        zamanlayici = setTimeout(() => { window._kaydiriliyor = false; kok.classList.remove('kaydiriliyor'); }, 150);
    }, { passive: true });
})();

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('aktif');
    mobilMenu.classList.toggle('aktif');
    document.body.style.overflow = mobilMenu.classList.contains('aktif') ? 'hidden' : '';
});

document.querySelectorAll('.mobil-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('aktif');
        mobilMenu.classList.remove('aktif');
        document.body.style.overflow = '';
    });
});

// ==========================================
// 7. ÇOK YÖNLÜ SCROLL REVEAL MOTORU
// ==========================================
const scrollObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('gorunur');
        }
    });
// Öğe ekrana girmeden ~%15 önce tetiklenir: hızlı kaydırmada bölümler boş görünmesin diye
// animasyon, öğe görünür olduğunda çoktan başlamış oluyor.
}, { threshold: 0, rootMargin: '0px 0px 15% 0px' });

document.querySelectorAll('.anim').forEach(el => {
    if (!el.closest('#ana-ekran')) scrollObs.observe(el);
});

// ==========================================
// 8. PARALLAX MOTORU
// ==========================================
(() => {
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    if (!parallaxEls.length) return;

    let ticking = false;

    function updateParallax() {
        const scrollY = window.scrollY;

        parallaxEls.forEach(el => {
            const speed = parseFloat(el.dataset.parallax);
            const offset = scrollY * speed;
            el.style.transform = `translateY(${offset}px)`;
        });

        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }, { passive: true });
})();

// ==========================================
// 9. SMOOTH SCROLL (navbar offset ile)
// ==========================================
// Sayfa geçiş animasyonu yöneticisi
const sayfaGecis = document.getElementById('sayfaGecis');
let gecisAktif = false;

function gecisIleScrollYap(hedef) {
    if (gecisAktif || !hedef) return;
    gecisAktif = true;

    const navbarYukseklik = document.getElementById('navbar').offsetHeight;

    // 1. Şeritleri aşağı indir (sahneyi kapat)
    sayfaGecis.classList.remove('cikis');
    sayfaGecis.classList.add('giris');

    // 2. Şeritler kapandıktan sonra (400ms + 4*60ms = ~640ms) anında scroll yap
    setTimeout(() => {
        const hedefPozisyon = hedef.getBoundingClientRect().top + window.scrollY - navbarYukseklik - 20;
        if (lenis) {
            lenis.scrollTo(hedefPozisyon, { immediate: true });
        } else {
            window.scrollTo(0, hedefPozisyon);
        }

        // 3. Kısa bekleme sonra şeritleri aç (sahneyi aç)
        setTimeout(() => {
            sayfaGecis.classList.remove('giris');
            sayfaGecis.classList.add('cikis');

            setTimeout(() => {
                sayfaGecis.classList.remove('cikis');
                gecisAktif = false;
            }, 650);
        }, 100);
    }, 550);
}

document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        // "#" tek başına geçerli bir seçici değil: en üste çık
        let hedef = null;
        try { hedef = href.length > 1 ? document.querySelector(href) : document.getElementById('ana-ekran'); } catch (_) { hedef = null; }
        if (!hedef) return;

        // Hedef zaten görünürdeyse geçiş animasyonu olmadan direkt scroll
        const rect = hedef.getBoundingClientRect();
        const gorunurMu = rect.top >= -100 && rect.top <= window.innerHeight * 0.5;

        if (gorunurMu) {
            const navbarYukseklik = document.getElementById('navbar').offsetHeight;
            const offset = -(navbarYukseklik + 20);
            if (lenis) {
                lenis.scrollTo(hedef, { offset });
            } else {
                const pos = hedef.getBoundingClientRect().top + window.scrollY - navbarYukseklik - 20;
                window.scrollTo({ top: pos, behavior: 'smooth' });
            }
        } else {
            gecisIleScrollYap(hedef);
        }
    });
});

// ==========================================
// 10. İLETİŞİM FORMU (EmailJS)
// ==========================================
(() => {
    // EmailJS başlat — SEN BUNU KENDİ HESABINLA DEĞİŞTİRMELİSİN
    // https://www.emailjs.com adresinden ücretsiz hesap aç
    // Service ID, Template ID ve Public Key'ini aşağıya yaz
    // EmailJS hesabı: info@erdiocal.com (Gmail servisi, şablon alıcısı info@erdiocal.com)
    const EMAILJS_PUBLIC_KEY = 'o5SZlPkcF9nHXgJHk';
    const EMAILJS_SERVICE_ID = 'service_r8gyh5m';
    const EMAILJS_TEMPLATE_ID = 'template_2el9v4b';
    // Mesajlar ayrıca panelde saklanır (panel.erdiocal.com, Türkticaret hostingi; kod: panel/)
    const PANEL_API = 'https://panel.erdiocal.com/api/mesaj.php';

    if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
        emailjs.init(EMAILJS_PUBLIC_KEY);
    }

    const form = document.getElementById('iletisimFormu');
    const durumEl = document.getElementById('formDurum');
    const gonderBtn = document.getElementById('formGonderBtn');
    if (!form) return;

    const durumMetinleri = {
        tr: { gonderiliyor: 'Gönderiliyor...', basarili: 'Mesajınız gönderildi!', hata: 'Bir hata oluştu. Lütfen mail ile iletişime geçin.' },
        en: { gonderiliyor: 'Sending...', basarili: 'Your message has been sent!', hata: 'An error occurred. Please contact via email.' }
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const dil = DilYoneticisi.aktif();
        const mt = durumMetinleri[dil];

        // Honeypot spam kontrolü
        const honeypot = form.querySelector('[name="website"]');
        if (honeypot && honeypot.value) return;

        // EmailJS ayarlanmamışsa mailto fallback
        if (EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
            const name = form.from_name.value;
            const email = form.from_email.value;
            const message = form.message.value;
            const subject = encodeURIComponent(`Portfolio İletişim: ${name}`);
            const body = encodeURIComponent(`Ad: ${name}\nEmail: ${email}\n\nMesaj:\n${message}`);
            window.location.href = `mailto:info@erdiocal.com?subject=${subject}&body=${body}`;
            durumEl.textContent = mt.basarili;
            durumEl.className = 'form-durum basarili';
            form.reset();
            if (typeof konfetiFirlat === 'function') konfetiFirlat();
            return;
        }

        // EmailJS (mail) ve panel (kayıt) birlikte; biri başarılıysa mesaj ulaşmış sayılır
        durumEl.textContent = mt.gonderiliyor;
        durumEl.className = 'form-durum';
        gonderBtn.disabled = true;
        const btnIcerik = gonderBtn.querySelector('.btn-icerik');
        const btnOk = gonderBtn.querySelector('.btn-ok');
        const orijinalMetin = btnIcerik ? btnIcerik.textContent : '';
        if (btnIcerik) btnIcerik.textContent = mt.gonderiliyor;
        if (btnOk) btnOk.style.display = 'none';
        gonderBtn.classList.add('yukleniyor');

        const mailGonder = typeof emailjs !== 'undefined'
            ? emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
            : Promise.reject(new Error('EmailJS yüklenmedi'));
        const panelGonder = fetch(PANEL_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ad: form.from_name.value,
                email: form.from_email.value,
                mesaj: form.message.value,
                dil,
                sayfa: location.pathname,
                website: honeypot ? honeypot.value : ''
            })
        }).then(r => { if (!r.ok) throw new Error('Panel ' + r.status); });

        Promise.allSettled([mailGonder, panelGonder])
            .then(sonuclar => {
                if (!sonuclar.some(s => s.status === 'fulfilled')) throw new Error('Gönderilemedi');
            })
            .then(() => {
                durumEl.textContent = mt.basarili;
                durumEl.className = 'form-durum basarili';
                // Dönüşüm: GA4'te "generate_lead" anahtar etkinlik olarak işaretlenebilir
                olayGonder('generate_lead', { method: 'form', dil });
                form.reset();
                if (typeof konfetiFirlat === 'function') konfetiFirlat();
            })
            .catch(() => {
                durumEl.textContent = mt.hata;
                durumEl.className = 'form-durum hata';
            })
            .finally(() => {
                gonderBtn.disabled = false;
                gonderBtn.classList.remove('yukleniyor');
                if (btnIcerik) btnIcerik.textContent = orijinalMetin;
                if (btnOk) btnOk.style.display = '';
            });
    });
})();

// ==========================================
// 11. KART IŞIK TAKİBİ (hafif hover parıltısı)
// ==========================================
(() => {
    document.querySelectorAll('.proje-kart').forEach(kart => {
        kart.addEventListener('mousemove', (e) => {
            const rect = kart.getBoundingClientRect();
            kart.style.setProperty('--mouse-x', ((e.clientX - rect.left) / rect.width) * 100 + '%');
            kart.style.setProperty('--mouse-y', ((e.clientY - rect.top) / rect.height) * 100 + '%');
        });
    });
})();

// ==========================================
// 13. BLOG MODAL SİSTEMİ
// ==========================================
(() => {
    const overlay = document.getElementById('blogModalOverlay');
    const modal = document.getElementById('blogModal');
    const baslikEl = document.getElementById('blogModalBaslik');
    const kategoriEl = document.getElementById('blogModalKategori');
    const tarihEl = document.getElementById('blogModalTarih');
    const etiketlerEl = document.getElementById('blogModalEtiketler');
    const icerikEl = document.getElementById('blogModalIcerik');
    const kapatBtn = document.getElementById('blogModalKapat');
    if (!overlay) return;
    const blogFocusTrap = focusTrapKur(modal);

    const dil = () => DilYoneticisi.aktif();

    // Blog yazıları veritabanı
    const yazilar = {
        'react-vs-vanilla': {
            tr: {
                baslik: 'React vs Vanilla JS: Ne Zaman Hangisi?',
                kategori: 'Frontend',
                tarih: 'Mart 2026',
                etiketler: ['React', 'JavaScript', 'Performans'],
                icerik: `
                    <h3>Giriş</h3>
                    <p>Modern web dünyasında framework seçimi, projenin geleceğini belirleyen en kritik kararlardan biri. Her projeye React eklemek refleks haline geldi ama <strong>gerçekten her zaman doğru seçim mi?</strong></p>

                    <h3>Vanilla JS Ne Zaman Parlıyor?</h3>
                    <p>Bazı senaryolarda saf JavaScript, framework'lerden çok daha iyi performans gösterir:</p>
                    <ul>
                        <li><strong>Statik portfolyo siteleri</strong> — Bu site gibi! DOM manipülasyonu az, animasyonlar CSS + Canvas ile yapılıyor.</li>
                        <li><strong>Landing page'ler</strong> — Tek sayfalık tanıtım siteleri için 45KB'lık React bundle gereksiz.</li>
                        <li><strong>Küçük widget'lar</strong> — Embed edilecek hafif bileşenler.</li>
                        <li><strong>Performans kritik uygulamalar</strong> — Her milisaniyenin önemli olduğu yerler.</li>
                    </ul>
                    <pre>// Vanilla JS ile basit bir toggle
document.querySelector('.btn').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
});</pre>

                    <h3>React Ne Zaman Şart?</h3>
                    <p>React'in gücü karmaşık state yönetimi ve bileşen tekrarı gerektiren projelerde ortaya çıkar:</p>
                    <ul>
                        <li><strong>Dashboard'lar</strong> — Gerçek zamanlı veri, tablolar, grafikler.</li>
                        <li><strong>E-ticaret</strong> — Sepet, filtreleme, ödeme akışı gibi iç içe state'ler.</li>
                        <li><strong>SaaS uygulamaları</strong> — Çok sayfalı, rol bazlı, API yoğun projeler.</li>
                        <li><strong>Takım projeleri</strong> — Component-based mimari, ekip içi tutarlılığı artırır.</li>
                    </ul>

                    <h3>Karar Matrisi</h3>
                    <p>Projenize karar verirken şu sorulara cevap arayın:</p>
                    <ul>
                        <li>Sayfada kaç bağımsız state var? → <strong>3'ten azsa:</strong> Vanilla yeterli.</li>
                        <li>Bileşen tekrarı var mı? → <strong>Evet:</strong> React mantıklı.</li>
                        <li>SEO kritik mi? → <strong>Evet:</strong> Next.js veya SSG düşünün.</li>
                        <li>Bundle boyutu önemli mi? → <strong>Evet:</strong> Vanilla veya Preact.</li>
                    </ul>

                    <h3>Sonuç</h3>
                    <p>Doğru araç, projeye göre değişir. <strong>Bu portfolyo sitesi saf JavaScript ile yazıldı</strong> — particle engine, X-ray efekti, 3D kartlar, tüm animasyonlar framework'süz. Sonuç: 0 dependency, anında yükleme, tam kontrol.</p>
                `
            },
            en: {
                baslik: 'React vs Vanilla JS: When to Use Which?',
                kategori: 'Frontend',
                tarih: 'March 2026',
                etiketler: ['React', 'JavaScript', 'Performance'],
                icerik: `
                    <h3>Introduction</h3>
                    <p>In the modern web world, choosing a framework is one of the most critical decisions that shapes a project's future. Adding React to every project has become a reflex, but <strong>is it always the right choice?</strong></p>

                    <h3>When Does Vanilla JS Shine?</h3>
                    <p>In certain scenarios, pure JavaScript outperforms frameworks significantly:</p>
                    <ul>
                        <li><strong>Static portfolio sites</strong> — Like this one! Minimal DOM manipulation, animations via CSS + Canvas.</li>
                        <li><strong>Landing pages</strong> — A 45KB React bundle is overkill for single-page promos.</li>
                        <li><strong>Small widgets</strong> — Lightweight embeddable components.</li>
                        <li><strong>Performance-critical apps</strong> — Where every millisecond counts.</li>
                    </ul>
                    <pre>// Simple toggle with Vanilla JS
document.querySelector('.btn').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
});</pre>

                    <h3>When Is React Essential?</h3>
                    <p>React's power emerges in projects requiring complex state management and component reuse:</p>
                    <ul>
                        <li><strong>Dashboards</strong> — Real-time data, tables, charts.</li>
                        <li><strong>E-commerce</strong> — Cart, filtering, payment flows with nested states.</li>
                        <li><strong>SaaS applications</strong> — Multi-page, role-based, API-heavy projects.</li>
                        <li><strong>Team projects</strong> — Component-based architecture ensures team consistency.</li>
                    </ul>

                    <h3>Decision Matrix</h3>
                    <p>Ask these questions when deciding:</p>
                    <ul>
                        <li>How many independent states on the page? → <strong>Less than 3:</strong> Vanilla is enough.</li>
                        <li>Component reuse needed? → <strong>Yes:</strong> React makes sense.</li>
                        <li>Is SEO critical? → <strong>Yes:</strong> Consider Next.js or SSG.</li>
                        <li>Does bundle size matter? → <strong>Yes:</strong> Vanilla or Preact.</li>
                    </ul>

                    <h3>Conclusion</h3>
                    <p>The right tool depends on the project. <strong>This portfolio was built with pure JavaScript</strong> — particle engine, X-ray effect, 3D cards, all animations without any framework. Result: 0 dependencies, instant loading, full control.</p>
                `
            }
        },
        'css-xray-efekti': {
            tr: {
                baslik: 'CSS Mask ile X-Ray Efekti Nasıl Yapılır?',
                kategori: 'CSS',
                tarih: 'Şubat 2026',
                etiketler: ['CSS', 'Canvas', 'Animasyon'],
                icerik: `
                    <h3>Perde Arkası</h3>
                    <p>Bu portfolyödeki fotoğraf hover efekti, <strong>Framer'ın ünlü X-Ray bileşeninden</strong> ilham alıyor. Fare ile fotoğrafın üzerine geldiğinizde, bir daire içinde kod matrisi görünür. İşte bu efektin nasıl çalıştığı.</p>

                    <h3>Katmanlı Mimari</h3>
                    <p>Efekt 4 katmandan oluşuyor:</p>
                    <ol>
                        <li><strong>Glitch Canvas (z-index: 1)</strong> — Rastgele harf ve sembollerle dolu bir canvas. Renkleri particle network ile senkronize.</li>
                        <li><strong>CRT Overlay (z-index: 2)</strong> — Eski monitör tarama çizgileri efekti.</li>
                        <li><strong>CRT Flicker (z-index: 3)</strong> — Titreşim animasyonu.</li>
                        <li><strong>Normal Fotoğraf (z-index: 5)</strong> — En üstte, mask ile delik açılıyor.</li>
                    </ol>

                    <h3>Sihirli Kısım: CSS Mask</h3>
                    <p>Fotoğrafın altındaki kodu göstermek için <code>mask-image</code> ile bir delik açıyoruz:</p>
                    <pre>// Mouse pozisyonunda radial-gradient mask
const mask = \`radial-gradient(
    circle 130px at \${x}px \${y}px,
    transparent 0%, transparent 35%,
    rgba(0,0,0,0.4) 55%,
    rgba(0,0,0,0.8) 70%,
    black 85%
)\`;
element.style.maskImage = mask;</pre>
                    <p><code>transparent</code> kısımlar deliği oluşturur, <code>black</code> kısımlar fotoğrafı gösterir. Gradient geçişi sayesinde kenarlar yumuşak.</p>

                    <h3>Silüet Maskeleme</h3>
                    <p>Glitch canvas'ın fotoğraf dışına taşmaması için PNG silüet kullanılıyor:</p>
                    <pre>.glitch-katman, .crt-overlay {
    mask-image: url('erdi-portrait.png');
    mask-size: contain;
    mask-position: bottom center;
    mask-repeat: no-repeat;
}</pre>

                    <h3>Renk Senkronizasyonu</h3>
                    <p>Glitch harfleri, arka plan particle ağının rengini takip eder. <code>window._particleHue</code> değişkeni üzerinden HSL renk paylaşılır ve <code>hslToRgb</code> ile canvas'a uygulanır.</p>

                    <h3>Sonuç</h3>
                    <p>Sıfır framework, sıfır kütüphane — sadece <strong>CSS mask-image + Canvas API + matematiksel renk interpolasyonu</strong>. Efektin tamamı ~120 satır JavaScript.</p>
                `
            },
            en: {
                baslik: 'How to Create an X-Ray Effect with CSS Mask?',
                kategori: 'CSS',
                tarih: 'February 2026',
                etiketler: ['CSS', 'Canvas', 'Animation'],
                icerik: `
                    <h3>Behind the Scenes</h3>
                    <p>The photo hover effect in this portfolio is inspired by <strong>Framer's famous X-Ray component</strong>. When you hover over the photo, a code matrix appears within a circle. Here's how it works.</p>

                    <h3>Layered Architecture</h3>
                    <p>The effect consists of 4 layers:</p>
                    <ol>
                        <li><strong>Glitch Canvas (z-index: 1)</strong> — A canvas filled with random letters and symbols. Colors synced with the particle network.</li>
                        <li><strong>CRT Overlay (z-index: 2)</strong> — Old monitor scan line effect.</li>
                        <li><strong>CRT Flicker (z-index: 3)</strong> — Flicker animation.</li>
                        <li><strong>Normal Photo (z-index: 5)</strong> — On top, with a hole opened via mask.</li>
                    </ol>

                    <h3>The Magic: CSS Mask</h3>
                    <p>To reveal the code beneath the photo, we create a hole using <code>mask-image</code>:</p>
                    <pre>// Radial-gradient mask at mouse position
const mask = \`radial-gradient(
    circle 130px at \${x}px \${y}px,
    transparent 0%, transparent 35%,
    rgba(0,0,0,0.4) 55%,
    rgba(0,0,0,0.8) 70%,
    black 85%
)\`;
element.style.maskImage = mask;</pre>
                    <p><code>transparent</code> areas create the hole, <code>black</code> areas show the photo. Gradient transitions create soft edges.</p>

                    <h3>Silhouette Masking</h3>
                    <p>To prevent the glitch canvas from spilling outside the photo, a PNG silhouette is used:</p>
                    <pre>.glitch-layer, .crt-overlay {
    mask-image: url('erdi-portrait.png');
    mask-size: contain;
    mask-position: bottom center;
    mask-repeat: no-repeat;
}</pre>

                    <h3>Color Synchronization</h3>
                    <p>Glitch characters follow the background particle network's color. The HSL color is shared via <code>window._particleHue</code> and applied to the canvas using <code>hslToRgb</code>.</p>

                    <h3>Conclusion</h3>
                    <p>Zero frameworks, zero libraries — just <strong>CSS mask-image + Canvas API + mathematical color interpolation</strong>. The entire effect is ~120 lines of JavaScript.</p>
                `
            }
        },
        'vercel-deploy': {
            tr: {
                baslik: 'Vercel ile Ücretsiz Deploy: Adım Adım Rehber',
                kategori: 'DevOps',
                tarih: 'Aralık 2025',
                etiketler: ['Vercel', 'CI/CD', 'GitHub'],
                icerik: `
                    <p><strong>Güncelleme (Aralık 2026):</strong> Bu site artık Astro ile derleniyor. Adım 2'ye derleme adımı olan projelerin ayarlarını ekledim; geçişin hikâyesi <a href="/blog/astro-gecisi/">Statik HTML'den Astro'ya</a> yazısında.</p>

                    <h3>Neden Vercel?</h3>
                    <p>Statik siteler ve frontend projeleri için Vercel, <strong>en hızlı ve en kolay deploy çözümü</strong>. Ücretsiz plan: sınırsız deploy, HTTPS, global CDN, custom domain.</p>

                    <h3>Adım 1: GitHub Deposu Hazırla</h3>
                    <p>Projenizi GitHub'a push'layın. Vercel, repo'nuzu doğrudan okuyacak:</p>
                    <pre>git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/user/repo.git
git push -u origin main</pre>

                    <h3>Adım 2: Vercel'e Bağlan</h3>
                    <p><strong>vercel.com</strong>'a gidin ve GitHub hesabınızla giriş yapın. "New Project" butonuna tıklayıp repo'nuzu seçin.</p>
                    <p><strong>Derleme adımı olmayan düz HTML/CSS/JS sitesi:</strong></p>
                    <ul>
                        <li><strong>Framework Preset:</strong> "Other"</li>
                        <li><strong>Build Command:</strong> Boş bırakın</li>
                        <li><strong>Output Directory:</strong> <code>./</code> (root)</li>
                    </ul>
                    <p><strong>Astro, Vite, Next.js gibi derleme adımı olan projeler:</strong> Vercel framework'ü genellikle kendisi tanır ve ayarları doldurur. Astro için:</p>
                    <ul>
                        <li><strong>Framework Preset:</strong> "Astro"</li>
                        <li><strong>Build Command:</strong> <code>npm run build</code></li>
                        <li><strong>Output Directory:</strong> <code>dist</code></li>
                    </ul>
                    <p>Bu ayarları dashboard yerine repodaki <code>vercel.json</code> dosyasına da yazabilirsiniz (<code>"framework"</code>, <code>"buildCommand"</code>, <code>"outputDirectory"</code>). Böylece ayarlar kodla birlikte sürüm kontrolünde durur.</p>

                    <h3>Adım 3: Custom Domain</h3>
                    <p>Vercel dashboard'da "Domains" sekmesine gidin. Domain'inizi ekleyin ve DNS ayarlarını yapın:</p>
                    <pre>Tip: A     | Ad: @    | Değer: 76.76.21.21
Tip: CNAME | Ad: www  | Değer: cname.vercel-dns.com</pre>
                    <p>DNS yayılımı genellikle 10 dakika ile 24 saat arasında sürer. Vercel otomatik olarak <strong>SSL sertifikası</strong> oluşturur.</p>

                    <h3>Adım 4: Otomatik CI/CD</h3>
                    <p>Artık her <code>git push</code> otomatik deploy tetikler:</p>
                    <ol>
                        <li>Kod'u değiştirin</li>
                        <li><code>git add . && git commit -m "update" && git push</code></li>
                        <li>Vercel otomatik build + deploy yapar (statik sitede ~15 saniye, derleme adımı varsa biraz daha uzun)</li>
                        <li><code>main</code>'e yapılan push doğrudan production'a gider</li>
                    </ol>
                    <p>Değişikliği önce denemek isterseniz ayrı bir dalda çalışın: <code>main</code> dışındaki dallara yapılan her push kendi <strong>Preview URL</strong>'ini alır. Beğenince dalı <code>main</code>'e birleştirin.</p>

                    <h3>Bonus: Environment Variables</h3>
                    <p>API key'ler gibi hassas değerler için Vercel dashboard'daki "Environment Variables" bölümünü kullanın. Asla repo'ya commit etmeyin!</p>

                    <h3>Sonuç</h3>
                    <p>Bu portfolyo sitesi bu yöntemle deploy ediliyor: <strong>GitHub push → Vercel Astro derlemesi → erdiocal.com'da canlı</strong>. Toplam maliyet: 0₺.</p>
                `
            },
            en: {
                baslik: 'Free Deployment with Vercel: Step-by-Step Guide',
                kategori: 'DevOps',
                tarih: 'December 2025',
                etiketler: ['Vercel', 'CI/CD', 'GitHub'],
                icerik: `
                    <p><strong>Update (December 2026):</strong> This site is now built with Astro. I added the settings for projects with a build step to Step 2; the story of the migration is in <a href="/en/blog/astro-gecisi/">From Static HTML to Astro</a>.</p>

                    <h3>Why Vercel?</h3>
                    <p>For static sites and frontend projects, Vercel is the <strong>fastest and easiest deploy solution</strong>. Free plan: unlimited deploys, HTTPS, global CDN, custom domain.</p>

                    <h3>Step 1: Prepare GitHub Repository</h3>
                    <p>Push your project to GitHub. Vercel will read your repo directly:</p>
                    <pre>git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/user/repo.git
git push -u origin main</pre>

                    <h3>Step 2: Connect to Vercel</h3>
                    <p>Go to <strong>vercel.com</strong> and sign in with your GitHub account. Click "New Project" and select your repo.</p>
                    <p><strong>Plain HTML/CSS/JS site with no build step:</strong></p>
                    <ul>
                        <li><strong>Framework Preset:</strong> "Other"</li>
                        <li><strong>Build Command:</strong> Leave empty</li>
                        <li><strong>Output Directory:</strong> <code>./</code> (root)</li>
                    </ul>
                    <p><strong>Projects with a build step, like Astro, Vite or Next.js:</strong> Vercel usually detects the framework and fills in the settings itself. For Astro:</p>
                    <ul>
                        <li><strong>Framework Preset:</strong> "Astro"</li>
                        <li><strong>Build Command:</strong> <code>npm run build</code></li>
                        <li><strong>Output Directory:</strong> <code>dist</code></li>
                    </ul>
                    <p>You can also put these settings in a <code>vercel.json</code> file in the repo instead of the dashboard (<code>"framework"</code>, <code>"buildCommand"</code>, <code>"outputDirectory"</code>), so they live in version control with the code.</p>

                    <h3>Step 3: Custom Domain</h3>
                    <p>Go to "Domains" tab in Vercel dashboard. Add your domain and configure DNS:</p>
                    <pre>Type: A     | Name: @   | Value: 76.76.21.21
Type: CNAME | Name: www | Value: cname.vercel-dns.com</pre>
                    <p>DNS propagation typically takes 10 minutes to 24 hours. Vercel automatically generates an <strong>SSL certificate</strong>.</p>

                    <h3>Step 4: Automatic CI/CD</h3>
                    <p>Now every <code>git push</code> triggers an automatic deploy:</p>
                    <ol>
                        <li>Make your changes</li>
                        <li><code>git add . && git commit -m "update" && git push</code></li>
                        <li>Vercel auto-builds and deploys (~15 seconds for a static site, a bit longer with a build step)</li>
                        <li>A push to <code>main</code> goes straight to production</li>
                    </ol>
                    <p>If you want to try a change first, work on a separate branch: every push to a branch other than <code>main</code> gets its own <strong>Preview URL</strong>. When you're happy, merge the branch into <code>main</code>.</p>

                    <h3>Bonus: Environment Variables</h3>
                    <p>For sensitive values like API keys, use the "Environment Variables" section in Vercel dashboard. Never commit them to the repo!</p>

                    <h3>Conclusion</h3>
                    <p>This portfolio site is deployed this way: <strong>GitHub push → Vercel Astro build → live on erdiocal.com</strong>. Total cost: $0.</p>
                `
            }
        }
    };

    function modalAc(blogId) {
        const d = dil();
        const yazi = yazilar[blogId];
        if (!yazi || !yazi[d]) return;
        const data = yazi[d];

        baslikEl.textContent = data.baslik;
        kategoriEl.textContent = data.kategori;
        tarihEl.textContent = data.tarih;
        etiketlerEl.innerHTML = data.etiketler.map(e => `<span>${e}</span>`).join('');
        icerikEl.innerHTML = data.icerik;

        overlay.classList.add('aktif');
        document.body.style.overflow = 'hidden';
        if (lenis) lenis.stop();
        blogFocusTrap.aktif();
    }

    function modalKapat() {
        overlay.classList.remove('aktif');
        document.body.style.overflow = '';
        if (lenis) lenis.start();
        blogFocusTrap.deaktif();
    }

    // Kart tıklama
    document.querySelectorAll('.blog-kart').forEach(kart => {
        // "Oku →" butonuna tıklama
        const okuBtn = kart.querySelector('.blog-oku');
        if (okuBtn) {
            okuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                // Ctrl/Cmd/Shift ile tıklanırsa yazının kendi sayfası yeni sekmede açılsın
                if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                // Modalda içeriği olmayan yazı (yalnızca kendi sayfası var): bağlantı normal açılsın
                if (!yazilar[kart.dataset.blog]) return;
                e.preventDefault();
                modalAc(kart.dataset.blog);
            });
        }
        // Kart'ın kendisine tıklama
        kart.style.cursor = 'pointer';
        kart.addEventListener('click', () => {
            const blogId = kart.dataset.blog;
            if (yazilar[blogId]) modalAc(blogId);
            else if (okuBtn) window.location.href = okuBtn.href;
        });
    });

    // Kapatma
    kapatBtn.addEventListener('click', modalKapat);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) modalKapat();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('aktif')) modalKapat();
    });
})();

// ==========================================
// 14. PROJE DETAY MODAL SİSTEMİ
// ==========================================
(() => {
    const overlay = document.getElementById('projeModalOverlay');
    const baslikEl = document.getElementById('projeModalBaslik');
    const numaraEl = document.getElementById('projeModalNumara');
    const etiketlerEl = document.getElementById('projeModalEtiketler');
    const icerikEl = document.getElementById('projeModalIcerik');
    const kapatBtn = document.getElementById('projeModalKapat');
    const projeModal = document.getElementById('projeModal');
    if (!overlay) return;
    const projeFocusTrap = focusTrapKur(projeModal);

    const dil = () => DilYoneticisi.aktif();

    const projeler = {
        deleteead: {
            numara: '01',
            etiketler: ['Steam', 'Co-op', 'Horror', 'Playtesting', 'SFX', 'Game Rules', 'Marketing'],
            tr: {
                baslik: 'Delete: E.A.D Core',
                icerik: `
                    <h3>Oyun</h3>
                    <p>2010'dan beri terk edilmiş bir yeraltı veri imha tesisinde geçen, 1–4 oyunculu online co-op hayatta kalma korku oyunu. Oyuncular veri disklerini bulup doğru sistemlerde imha ediyor; her oyuncunun kendine özgü bir yeteneği var. ShaperonWorks'ün ilk Steam oyunu, çıkış Q4 2026.</p>
                    <h3>Özellikler</h3>
                    <ul>
                        <li>1–4 oyunculu online co-op</li>
                        <li>Steam Başarımları, Steam Cloud ve istatistik desteği</li>
                        <li>31 dilde arayüz ve altyazı</li>
                        <li>Türkçe ve İngilizce tam seslendirme</li>
                    </ul>
                    <h3>Rolüm</h3>
                    <p>Oyunu ekip olarak geliştiriyoruz. En çok zamanımı test alıyor: her yeni sürümü oynuyor, hataları ve dengesiz yerleri ekibe yazıyorum. Bunun yanında ses efektlerinde, oyun içi kuralların belirlenmesinde, planlamada ve pazarlamada (Steam sayfası, duyurular, sosyal medya) çalışıyorum.</p>
                    <p><a href="https://store.steampowered.com/app/4892710/Delete_EAD_Core/" target="_blank" rel="noopener" class="proje-modal-link">Steam'de İstek Listesine Ekle →</a></p>
                `
            },
            en: {
                baslik: 'Delete: E.A.D Core',
                icerik: `
                    <h3>The Game</h3>
                    <p>A 1–4 player online co-op survival horror game set in an underground data-destruction facility abandoned since 2010. Players find data disks and destroy them in the right systems; each player has a unique ability. ShaperonWorks' first Steam game, releasing Q4 2026.</p>
                    <h3>Features</h3>
                    <ul>
                        <li>1–4 player online co-op</li>
                        <li>Steam Achievements, Steam Cloud and stats</li>
                        <li>Interface and subtitles in 31 languages</li>
                        <li>Full Turkish and English voice-over</li>
                    </ul>
                    <h3>My Role</h3>
                    <p>We build the game as a team. Testing takes most of my time: I play every new build and write up bugs and balance problems for the team. I also work on the sound effects, the in-game rules, planning and marketing (the Steam page, announcements, social media).</p>
                    <p><a href="https://store.steampowered.com/app/4892710/Delete_EAD_Core/" target="_blank" rel="noopener" class="proje-modal-link">Wishlist on Steam →</a></p>
                `
            }
        },
        pawnshop: {
            numara: '02',
            etiketler: ['Unity', 'C#', 'Pixel Art', 'Tycoon', 'Unity IAP', 'AdMob'],
            tr: {
                baslik: 'Luxury Pawn Shop Simulator',
                icerik: `
                    <h3>Fikir</h3>
                    <p>Lüks eşyaların alınıp satıldığı bir rehinci dükkânını yönettiğin, izometrik 2D piksel art tarzında bir mobil simülasyon / tycoon oyunu. Kişisel projem; iOS ve Android için geliştiriyorum.</p>
                    <h3>Neler Yapıyorum</h3>
                    <ul>
                        <li>Unity ve C# ile oyun mantığı ve arayüz</li>
                        <li>Oyun ekonomisi ve gelir modeli tasarımı (uygulama içi satın alma ve reklam)</li>
                        <li>Unity Analytics ile ilk dakikaların akışını ve ekonomi dengesini ölçme</li>
                        <li>Remote Config ile güncelleme beklemeden denge ayarı</li>
                        <li>2D piksel art iş akışı</li>
                    </ul>
                    <h3>Durum</h3>
                    <p>Geliştirme aşamasında. Oyunun <a href="/privacy" class="proje-modal-link">gizlilik politikası</a> ve <a href="/support" class="proje-modal-link">destek sayfası</a> bu sitede yayında.</p>
                `
            },
            en: {
                baslik: 'Luxury Pawn Shop Simulator',
                icerik: `
                    <h3>The Idea</h3>
                    <p>A mobile simulation / tycoon game in isometric 2D pixel art where you run a pawn shop trading luxury goods. A personal project I'm building for iOS and Android.</p>
                    <h3>What I'm Building</h3>
                    <ul>
                        <li>Game logic and UI in Unity and C#</li>
                        <li>In-game economy and revenue model (in-app purchases and ads)</li>
                        <li>Measuring first-session flow and economy balance with Unity Analytics</li>
                        <li>Tuning balance without an app update via Remote Config</li>
                        <li>2D pixel art workflow</li>
                    </ul>
                    <h3>Status</h3>
                    <p>In development. The game's <a href="/privacy" class="proje-modal-link">privacy policy</a> and <a href="/support" class="proje-modal-link">support page</a> are live on this site.</p>
                `
            }
        },
    };

    function projeModalAc(projeId) {
        const d = dil();
        const proje = projeler[projeId];
        if (!proje || !proje[d]) return;
        const data = proje[d];

        numaraEl.textContent = proje.numara;
        baslikEl.textContent = data.baslik;
        etiketlerEl.innerHTML = proje.etiketler.map(e => `<span>${e}</span>`).join('');
        icerikEl.innerHTML = data.icerik;

        overlay.classList.add('aktif');
        document.body.style.overflow = 'hidden';
        if (lenis) lenis.stop();
        projeFocusTrap.aktif();
    }

    function projeModalKapat() {
        overlay.classList.remove('aktif');
        document.body.style.overflow = '';
        if (lenis) lenis.start();
        projeFocusTrap.deaktif();
    }

    document.querySelectorAll('.proje-kart').forEach(kart => {
        kart.style.cursor = 'pointer';
        kart.addEventListener('click', (e) => {
            // Kartın içindeki linkler kendi işini yapsın
            if (e.target.closest('a')) return;
            // Vaka çalışması sayfası olan projeler o sayfaya gider
            if (kart.dataset.sayfa) { window.location.href = kart.dataset.sayfa; return; }
            const projeId = kart.dataset.proje;
            if (projeId) projeModalAc(projeId);
        });
    });

    kapatBtn.addEventListener('click', projeModalKapat);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) projeModalKapat();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('aktif')) projeModalKapat();
    });
})();

// ==========================================
// 15. SCROLL PROGRESS BAR
// ==========================================
(() => {
    const bar = document.getElementById('scrollIlerleme');
    if (!bar) return;
    // CSS scroll-driven animasyonu varsa çubuğu CSS yönetiyor (style.css → ilerlemeDoldur)
    if (window.CSS && CSS.supports('animation-timeline: scroll()')) return;

    function guncelle() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const yuzde = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        bar.style.width = yuzde + '%';
    }

    window.addEventListener('scroll', guncelle, { passive: true });
    // Açılışta hemen ölçmüyoruz (scrollHeight okuması tüm sayfanın düzenini erkenden hesaplatıyordu);
    // sayfa kaydırılmış açılırsa (yenileme) load'dan sonra bir kez güncelle.
    window.addEventListener('load', () => requestAnimationFrame(guncelle));
})();

// ==========================================
// 15.5. HERO SCROLL INDICATOR
// ==========================================
(() => {
    const ind = document.getElementById('scrollIndicator');
    if (!ind) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 200) {
            ind.classList.add('gizli');
        } else {
            ind.classList.remove('gizli');
        }
    }, { passive: true });
})();

// ==========================================
// 15.6. YUKARI ÇIK BUTONU
// ==========================================
(() => {
    const btn = document.getElementById('yukariBtn');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 600) {
            btn.classList.add('gorunur');
        } else {
            btn.classList.remove('gorunur');
        }
    }, { passive: true });

    btn.addEventListener('click', () => {
        if (lenis) {
            lenis.scrollTo(0, { duration: 1.5 });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
})();

// ==========================================
// 17. KONFETİ EFEKTİ (FORM BAŞARI)
// ==========================================
function konfetiFirlat() {
    const renkler = ['#7f5af0', '#2cb67d', '#fff', '#ffd700', '#ff6b6b', '#a29bfe', '#fd79a8'];
    const PARCA_SAYISI = 50;

    for (let i = 0; i < PARCA_SAYISI; i++) {
        const parca = document.createElement('div');
        parca.className = 'konfeti-parca';
        parca.style.left = Math.random() * 100 + 'vw';
        parca.style.top = '-10px';
        parca.style.backgroundColor = renkler[Math.floor(Math.random() * renkler.length)];
        parca.style.width = (Math.random() * 8 + 5) + 'px';
        parca.style.height = (Math.random() * 8 + 5) + 'px';
        parca.style.animationDelay = (Math.random() * 0.8) + 's';
        parca.style.animationDuration = (Math.random() * 1 + 1) + 's';
        document.body.appendChild(parca);

        setTimeout(() => parca.remove(), 2500);
    }
}

// ==========================================
// 19. EASTER EGG — KONAMI CODE
// ==========================================
(() => {
    const kod = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    let adim = 0;

    document.addEventListener('keydown', (e) => {
        if (e.key === kod[adim]) {
            adim++;
            if (adim === kod.length) {
                adim = 0;
                easterEggCalistir();
            }
        } else {
            adim = 0;
        }
    });

    function easterEggCalistir() {
        // Matrix efekti — ekranda yeşil karakterler yağsın
        if (typeof konfetiFirlat === 'function') konfetiFirlat();

        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none;overflow:hidden;';
        document.body.appendChild(overlay);

        const chars = 'アイウエオカキクケコサシスセソタチツテト01';
        for (let i = 0; i < 40; i++) {
            const col = document.createElement('div');
            col.style.cssText = `position:absolute;top:-100%;left:${Math.random()*100}vw;font-family:var(--font-kod);font-size:${12+Math.random()*14}px;color:#2cb67d;opacity:${0.3+Math.random()*0.5};writing-mode:vertical-rl;animation:matrixFall ${2+Math.random()*3}s linear ${Math.random()*2}s forwards;white-space:nowrap;`;
            let txt = '';
            for (let j = 0; j < 20; j++) txt += chars[Math.floor(Math.random()*chars.length)];
            col.textContent = txt;
            overlay.appendChild(col);
        }

        setTimeout(() => overlay.remove(), 6000);
    }

    // CSS animasyonu ekle
    if (!document.getElementById('easterEggStyle')) {
        const s = document.createElement('style');
        s.id = 'easterEggStyle';
        s.textContent = '@keyframes matrixFall{0%{top:-20%;opacity:0}10%{opacity:1}90%{opacity:1}100%{top:110%;opacity:0}}';
        document.head.appendChild(s);
    }
})();

// ==========================================
// 20. COOKIE BANNER & GA KONTROL
// ==========================================
(() => {
    const banner = document.getElementById('cookieBanner');
    const kabulBtn = document.getElementById('cookieKabul');
    const reddetBtn = document.getElementById('cookieReddet');
    if (!banner) return;

    const tercih = localStorage.getItem('cookie-tercih');

    if (!tercih) {
        // İlk ziyaret — banner göster
        banner.style.display = 'flex';
    } else if (tercih === 'kabul') {
        // Daha önce kabul etti — GA çalışsın
        gaBaslat();
    }
    // 'reddet' ise hiçbir şey yapma

    kabulBtn?.addEventListener('click', () => {
        localStorage.setItem('cookie-tercih', 'kabul');
        banner.style.display = 'none';
        gaBaslat();
    });

    reddetBtn?.addEventListener('click', () => {
        localStorage.setItem('cookie-tercih', 'reddet');
        banner.style.display = 'none';
        gaDeaktif();
    });

    function gaBaslat() {
        // GA betiği onaydan önce hiç yüklenmez; onayla birlikte head'deki yükleyici çalışır
        if (typeof window.analitikYukle === 'function') window.analitikYukle();
    }

    function gaDeaktif() {
        // Aynı oturumda önce kabul edilip sonra reddedildiyse ölçümü durdur
        window['ga-disable-G-VGZ26N6CFE'] = true;
    }
})();

// ==========================================
// HİZMETLER: DİKEY KAYDIRMA → YATAY RAY
// ==========================================
// Bölüm, rayın taşan genişliği kadar uzar; sahne yapışkan kalır, ray kaydırmayla sola kayar.
// Telefonda (≤768px) parmakla yatay kaydırma kullanılır.
(() => {
    const bolum = document.getElementById('hizmetler');
    const ray = document.getElementById('hizmetRay');
    const ilerleme = document.getElementById('hizmetIlerleme');
    if (!bolum || !ray) return;
    let fazla = 0;    // rayın taşan genişliği (px)
    let bolumUst = 0; // bölümün sayfa başına uzaklığı (px)

    // Ölçüm ResizeObserver geri çağrısında yapılır: o anda düzen zaten hesaplanmış olur,
    // böylece ölçmek için tarayıcıya erkenden düzen hesaplatmayız. Önce oku, sonra yaz.
    function olc() {
        if (matchMedia('(max-width: 768px)').matches) { bolum.style.height = ''; ray.style.transform = ''; fazla = 0; return; }
        const y = window.scrollY;
        const yeniFazla = Math.max(0, ray.scrollWidth - ray.clientWidth);
        bolumUst = bolum.getBoundingClientRect().top + y;
        fazla = yeniFazla;
        const yukseklik = (window.innerHeight + fazla) + 'px';
        if (bolum.style.height !== yukseklik) bolum.style.height = yukseklik;
        guncelle(y);
    }
    function guncelle(y = window.scrollY) {
        if (!fazla) return;
        // Bölüm yüksekliği innerHeight + fazla (padding yok), yani kaydırılacak mesafe tam olarak "fazla"
        const p = Math.max(0, Math.min(1, (y - bolumUst) / fazla));
        ray.style.transform = `translate3d(${(-p * fazla).toFixed(1)}px, 0, 0)`;
        if (ilerleme) ilerleme.style.setProperty('--ilerleme', p.toFixed(3));
    }
    let bekliyor = false;
    window.addEventListener('scroll', () => {
        if (bekliyor) return;
        bekliyor = true;
        requestAnimationFrame(() => { bekliyor = false; guncelle(); });
    }, { passive: true });
    window.addEventListener('resize', olc);
    // body: üstteki içerik (fontlar, görseller) yükseklik değiştirirse bölümün konumu kayar; ray: genişlik.
    // İlk gözlem de ilk düzenden sonra gelir; açılıştaki ölçüm buradan yapılır.
    const gozlemci = new ResizeObserver(olc);
    gozlemci.observe(document.body);
    gozlemci.observe(ray);
})();

// ==========================================
// ÖNCEKİ YILLAR (Kariyer zaman çizelgesi)
// ==========================================
(() => {
    const btn = document.querySelector('.timeline-tumu');
    if (!btn) return;
    btn.addEventListener('click', () => {
        const zaman = document.getElementById(btn.getAttribute('aria-controls'));
        if (!zaman) return;
        zaman.classList.remove('kapali');
        btn.setAttribute('aria-expanded', 'true');
        btn.style.display = 'none';
        // Düğme kaybolunca odak boşa düşmesin: ilk açılan kartın başlığına geç
        const ilk = zaman.querySelector('.timeline-item.eski h3');
        if (ilk) { ilk.setAttribute('tabindex', '-1'); ilk.focus({ preventScroll: true }); }
        // Sayfa uzadı: Lenis kaydırma sınırını yeniden ölçsün
        if (typeof lenis !== 'undefined' && lenis) lenis.resize();
    });
})();
