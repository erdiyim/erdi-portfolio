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
// "Hareketi azalt" açıksa da tarayıcının kendi kaydırması kalır.
if (typeof Lenis !== 'undefined' && !dokunmatik && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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

// E-posta ve WhatsApp bağlantısı tıklamaları (iletişim bölümü, gizlilik metni vb.)
document.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[href^="mailto:"], a[href^="https://wa.me/"]');
    if (link) olayGonder('contact', { method: link.protocol === 'mailto:' ? 'email' : 'whatsapp' });
});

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
        if (dilBtn) dilBtn.addEventListener('click', dilDegistir);
    }

    return { dilDegistir, aktif, baslat };
})();
DilYoneticisi.baslat();

// ==========================================
// 6. NAVİGASYON
// ==========================================
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobilMenu = document.getElementById('mobil-menu');

window.addEventListener('scroll', () => { navbar.classList.toggle('scrolled', window.scrollY > 40); }, { passive: true });

function mobilMenuAyarla(acik) {
    hamburger.classList.toggle('aktif', acik);
    mobilMenu.classList.toggle('aktif', acik);
    hamburger.setAttribute('aria-expanded', String(acik));
    document.body.style.overflow = acik ? 'hidden' : '';
    if (lenis) lenis[acik ? 'stop' : 'start']();
}

hamburger.addEventListener('click', () => mobilMenuAyarla(!mobilMenu.classList.contains('aktif')));
document.querySelectorAll('.mobil-link').forEach(link => link.addEventListener('click', () => mobilMenuAyarla(false)));
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobilMenu.classList.contains('aktif')) { mobilMenuAyarla(false); hamburger.focus(); }
});
// Pencere genişleyip masaüstü menüsüne geçilirse açık kalan menü sayfayı kilitlemesin
window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) mobilMenuAyarla(false); });

// ==========================================
// EKRAN ALTINDAKİ BÖLÜMLERİ SIRAYLA YERLEŞTİR
// ==========================================
// style.css bu bölümleri content-visibility: auto ile erteler. Sayfa yüklendikten sonra boş anlarda birer birer açılır;
// menüden bir bölüme gidilecekse (konum doğru ölçülsün diye) kalanlar hemen açılır.
const bekleyenBolumler = [...document.querySelectorAll('.bolum, #footer')];
function bolumleriAc() {
    if (!bekleyenBolumler.length) return;
    bekleyenBolumler.splice(0).forEach(b => b.classList.add('yerlesti'));
}
if (location.hash) bolumleriAc();
else {
    const bosta = window.requestIdleCallback ? (is) => requestIdleCallback(is, { timeout: 1500 }) : (is) => setTimeout(is, 200);
    const siradaki = () => {
        const bolum = bekleyenBolumler.shift();
        if (bolum) { bolum.classList.add('yerlesti'); bosta(siradaki); }
    };
    window.addEventListener('load', () => bosta(siradaki), { once: true });
}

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
// 9. SMOOTH SCROLL (navbar offset ile)
// ==========================================
const hareketAz = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        // "#" tek başına geçerli bir seçici değil: en üste çık
        let hedef = null;
        try { hedef = href.length > 1 ? document.querySelector(href) : document.getElementById('ana-ekran'); } catch (_) { hedef = null; }
        if (!hedef) return;
        bolumleriAc();
        const konum = hedef.id === 'ana-ekran' ? 0 : hedef.getBoundingClientRect().top + window.scrollY - 82;
        if (lenis && !hareketAz.matches) {
            // Uzak bölümlere giderken de aynı akıcılık: süre mesafeyle uzar ama 1,8 saniyeyi geçmez
            const mesafe = Math.abs(konum - window.scrollY);
            lenis.scrollTo(konum, { duration: Math.min(1.8, 0.8 + mesafe / 5000) });
        } else {
            window.scrollTo({ top: konum, behavior: hareketAz.matches ? 'auto' : 'smooth' });
        }
        // Klavye ve ekran okuyucu: odak da hedefe geçsin
        if (!hedef.hasAttribute('tabindex')) hedef.setAttribute('tabindex', '-1');
        hedef.focus({ preventScroll: true });
    });
});

// ==========================================
// 10. İLETİŞİM FORMU
// ==========================================
(() => {
    const form = document.getElementById('iletisimFormu');
    if (!form) return;

    // EmailJS hesabı: info@erdiocal.com (Gmail servisi, şablon alıcısı info@erdiocal.com). Anahtar herkese açık türden.
    const EMAILJS_PUBLIC_KEY = 'o5SZlPkcF9nHXgJHk';
    const EMAILJS_SERVICE_ID = 'service_r8gyh5m';
    const EMAILJS_TEMPLATE_ID = 'template_2el9v4b';
    // Mesajlar ayrıca panelde saklanır (panel.erdiocal.com, Türkticaret hostingi; kod: panel/)
    const PANEL_API = 'https://panel.erdiocal.com/api/mesaj.php';
    const EPOSTA = 'info@erdiocal.com';
    if (typeof emailjs !== 'undefined') emailjs.init(EMAILJS_PUBLIC_KEY);

    const dil = DilYoneticisi.aktif();
    const M = {
        tr: {
            ad: 'Adınızı yazın.', email: 'E-posta adresinizi kontrol edin. Örnek: ad@site.com', mesaj: 'Bir iki cümle yazın ya da yukarıdan bir konu seçin.',
            gonderiliyor: 'Gönderiliyor', hata: 'Mesaj gönderilemedi, yazdıklarınız duruyor. Tekrar deneyin ya da ', hataBag: 'e-postayla gönderin',
            tamam: (ad) => `Teşekkürler, ${ad}.`, tamamAlt: (email) => `Mesajınız bana ulaştı. Size ${email} adresine yazacağım.`
        },
        en: {
            ad: 'Enter your name.', email: 'Check your email address. Example: name@site.com', mesaj: 'Write a sentence or two, or pick a topic above.',
            gonderiliyor: 'Sending', hata: 'The message could not be sent, but your text is still here. Try again or ', hataBag: 'send it by email',
            tamam: (ad) => `Thank you, ${ad}.`, tamamAlt: (email) => `Your message has reached me. I'll reply to ${email}.`
        }
    }[dil];

    const { from_name: ad, from_email: email, aciklama, message, website } = form.elements;
    const durumEl = document.getElementById('formDurum');
    const gonderBtn = document.getElementById('formGonderBtn');
    const btnYazi = gonderBtn.querySelector('.btn-icerik');
    const tamam = document.getElementById('formTamam');
    const konular = () => [...form.querySelectorAll('[name="konu"]:checked')].map(k => k.value);

    // Uyarılar tarayıcının değil sayfanın dilinde, alanın altında çıkar
    form.noValidate = true;
    const kurallar = [
        [ad, () => ad.value.trim() ? '' : M.ad],
        [email, () => email.validity.valid && /\.[^.\s]{2,}$/.test(email.value.trim()) ? '' : M.email],
        [aciklama, () => aciklama.value.trim() || konular().length ? '' : M.mesaj]
    ];
    function uyar(alan, metin) {
        document.getElementById(alan.id + 'Hata').textContent = metin;
        if (metin) alan.setAttribute('aria-invalid', 'true'); else alan.removeAttribute('aria-invalid');
    }
    // Uyarı çıkmış bir alan düzelince uyarı hemen kalkar; yazarken yeni uyarı çıkmaz
    form.addEventListener('input', () => kurallar.forEach(([alan, bak]) => {
        if (alan.hasAttribute('aria-invalid') && !bak()) uyar(alan, '');
    }));

    function durumYaz(metin, bag) {
        durumEl.textContent = metin;
        durumEl.classList.toggle('hata', !!bag);
        if (bag) durumEl.append(bag, '.');
    }
    function mesgul(evet) {
        gonderBtn.disabled = evet;
        gonderBtn.classList.toggle('yukleniyor', evet);
        btnYazi.textContent = evet ? M.gonderiliyor : btnYazi.dataset[dil];
    }
    const sureli = (is) => Promise.race([is, new Promise((_, red) => setTimeout(() => red(new Error('Zaman aşımı')), 15000))]);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (website.value) return; // bal küpü: insan bu alanı görmez

        let ilkHatali = null;
        kurallar.forEach(([alan, bak]) => {
            const metin = bak();
            uyar(alan, metin);
            if (metin && !ilkHatali) ilkHatali = alan;
        });
        if (ilkHatali) { ilkHatali.focus(); return; }

        const secilen = konular();
        message.value = [secilen.length ? `İhtiyaç: ${secilen.join(', ')}` : '', aciklama.value.trim()].filter(Boolean).join('\n\n');
        durumYaz('');
        mesgul(true);

        const mailGonder = typeof emailjs !== 'undefined'
            ? emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
            : Promise.reject(new Error('EmailJS yüklenmedi'));
        const panelGonder = fetch(PANEL_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ad: ad.value.trim(), email: email.value.trim(), mesaj: message.value, dil, sayfa: location.pathname, website: website.value })
        }).then(r => { if (!r.ok) throw new Error('Panel ' + r.status); });

        // Bildirim e-postası ile panel kaydı birlikte gider; biri ulaşınca mesaj ulaşmış sayılır, diğeri beklenmez
        Promise.any([sureli(mailGonder), sureli(panelGonder)]).then(() => {
            // Dönüşüm: GA4'te "generate_lead" anahtar etkinlik olarak işaretlenebilir
            olayGonder('generate_lead', { method: 'form', dil });
            tamam.querySelector('h3').textContent = M.tamam(ad.value.trim());
            tamam.querySelector('p').textContent = M.tamamAlt(email.value.trim());
            form.reset();
            form.hidden = true;
            tamam.hidden = false;
            tamam.focus({ preventScroll: true });
            tamam.scrollIntoView({ block: 'nearest' });
            konfetiFirlat();
        }).catch(() => {
            const bag = document.createElement('a');
            bag.href = `mailto:${EPOSTA}?subject=${encodeURIComponent('Proje: ' + ad.value.trim())}&body=${encodeURIComponent(message.value)}`;
            bag.textContent = M.hataBag;
            durumYaz(M.hata, bag);
        }).finally(() => mesgul(false));
    });

    document.getElementById('formYeni').addEventListener('click', () => {
        tamam.hidden = true;
        form.hidden = false;
        ad.focus();
    });
})();

// ==========================================
// 11. TEK TIKLA KOPYALAMA
// ==========================================
document.querySelectorAll('[data-kopyala]').forEach(btn => {
    const yazi = btn.querySelector('span');
    const ilk = yazi.textContent;
    const M = { tr: ['Kopyalandı', 'Seçildi'], en: ['Copied', 'Selected'] }[DilYoneticisi.aktif()];
    let zaman;
    btn.addEventListener('click', async () => {
        let oldu = true;
        try {
            await navigator.clipboard.writeText(btn.dataset.kopyala);
        } catch (_) {
            // Pano izni yoksa adres seçili kalır; Ctrl+C ile alınabilir
            getSelection().selectAllChildren(document.getElementById(btn.getAttribute('aria-describedby')));
            oldu = document.execCommand('copy');
        }
        yazi.textContent = M[oldu ? 0 : 1];
        btn.classList.toggle('oldu', oldu);
        olayGonder('contact', { method: 'email_kopya' });
        clearTimeout(zaman);
        zaman = setTimeout(() => { yazi.textContent = ilk; btn.classList.remove('oldu'); }, 2400);
    });
});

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
// 15.6. YUKARI ÇIK BUTONU
// ==========================================
(() => {
    const btn = document.getElementById('yukariBtn');
    if (!btn) return;

    // Form düğmenin durduğu alt şeritteyken gizlenir: telefonda alanların ve Gönder düğmesinin üstüne biniyordu
    let formGorunur = false;
    const guncelle = () => btn.classList.toggle('gorunur', window.scrollY > 600 && !formGorunur);
    window.addEventListener('scroll', guncelle, { passive: true });
    const formPanel = document.querySelector('.form-panel');
    if (formPanel) new IntersectionObserver(([k]) => { formGorunur = k.isIntersecting; guncelle(); }, { rootMargin: '-88% 0px 0px 0px' }).observe(formPanel);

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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const renkler = ['#7f5af0', '#9d84f5', '#c9bcfb', '#fff'];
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
        // İlk ziyaret. Telefonda bildirim hero düğmelerinin üstüne biniyordu: orada düğmeler geçilince açılır.
        const goster = () => { banner.style.display = 'flex'; };
        const dugmeler = document.querySelector('.hero-butonlar');
        if (dugmeler && window.matchMedia('(max-width: 960px)').matches) {
            new IntersectionObserver(([k], gozcu) => {
                if (k.isIntersecting || k.boundingClientRect.top > 0) return;
                gozcu.disconnect();
                goster();
            }).observe(dugmeler);
        } else goster();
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
