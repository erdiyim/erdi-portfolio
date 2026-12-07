// İki dil (TR/EN) için ortak yardımcılar.
// Türkçe sayfalar kökte (/, /blog/..., /projeler/...), İngilizceleri /en/ altında aynı yolda.
// Bileşenler metni Türkçe yazar ve çevirisini data-en özniteliğinde taşır; /en/ sayfalarında
// middleware (src/middleware.js) enCevir() ile bu çevirileri derleme sırasında HTML'e yerleştirir.
import { parse, render, ELEMENT_NODE, TEXT_NODE } from 'ultrahtml';

export const SITE = 'https://www.erdiocal.com';
export const DILLER = ['tr', 'en'];

/** '/blog/x/' → '/en/blog/x/' (dil 'en' ise); '/' → '/en/' */
export const dilYolu = (yol, dil) => (dil === 'en' ? `/en${yol}` : yol);

/** Bir sayfanın iki dildeki tam adresleri: { tr, en } */
export const adresler = (yol) => ({ tr: SITE + yol, en: SITE + dilYolu(yol, 'en') });

/** <link rel="alternate" hreflang> listesi: tr, en ve x-default (Türkçe) */
export const hreflangListesi = (yol) => {
  const a = adresler(yol);
  return [
    { hreflang: 'tr', href: a.tr },
    { hreflang: 'en', href: a.en },
    { hreflang: 'x-default', href: a.tr },
  ];
};

export const ogLocale = (dil) => (dil === 'en' ? 'en_US' : 'tr_TR');

// ---- /en/ sayfaları için HTML dönüşümü ----

// İki dilli olan site içi yollar: bunlara giden bağlantılar /en/ sürümüne çevrilir.
// (Görseller, fontlar, CV, /privacy, /support gibi tek dilli adresler olduğu gibi kalır.)
const IKI_DILLI = /^\/(?:$|#|\?|blog(?:\/|$)|projeler\/|gizlilik(?:\/|$))/;
const enBaglanti = (deger) => (deger && IKI_DILLI.test(deger) ? `/en${deger}` : deger);

// public/app.js → metniYaz ile aynı kural: çeviride gerçek HTML etiketi varsa HTML olarak yazılır
const HTML_ETIKETI = /<\/?(span|a|br|strong|em|b|i)\b/i;
const coz = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

const metin = (deger, parent) => ({ type: TEXT_NODE, value: deger, parent });
const sinifVar = (el, ad) => (el.attributes?.class || '').split(/\s+/).includes(ad);

function cocuklariAta(el, cocuklar) {
  el.children = cocuklar;
  for (const c of cocuklar) c.parent = el;
}

// ham: öznitelikte yazıldığı haliyle (HTML kaçışlı) çeviri
function metniYaz(el, ham) {
  const cozulmus = coz(ham);
  const icerik = el.children.find((c) => c.type === ELEMENT_NODE && sinifVar(c, 'btn-icerik'));
  if (icerik) { cocuklariAta(icerik, [metin(ham, icerik)]); return; }

  if (HTML_ETIKETI.test(cozulmus)) { cocuklariAta(el, parse(cozulmus).children); return; }

  // İkonlu öğeler: yalnızca dolu metin düğümünü değiştir, ikon kalsın
  if (el.children.some((c) => c.type === ELEMENT_NODE)) {
    const dugum = el.children.find((c) => c.type === TEXT_NODE && c.value.trim());
    if (dugum) { dugum.value = (dugum === el.children[0] ? '' : ' ') + ham; return; }
  }
  cocuklariAta(el, [metin(ham, el)]);
}

function gez(dugum, ziyaret) {
  if (dugum.type === ELEMENT_NODE) ziyaret(dugum);
  // ziyaret çocukları değiştirebilir: yeni çocuklar da gezilsin (ör. çeviriden gelen <a>)
  if (dugum.children) for (const c of [...dugum.children]) gez(c, ziyaret);
}

/** Türkçe yazılmış sayfa HTML'ini İngilizceye çevirir (yalnızca /en/ sayfalarında çağrılır). */
export async function enCevir(html) {
  const agac = parse(html);
  gez(agac, (el) => {
    const a = el.attributes;
    if (!a) return;
    if (a['data-tr'] !== undefined && a['data-en'] !== undefined) metniYaz(el, a['data-en']);
    if (a['data-en-ph'] !== undefined) a.placeholder = a['data-en-ph'];
    if (a['data-en-aria'] !== undefined) a['aria-label'] = a['data-en-aria'];
    if (a['data-en-alt'] !== undefined) a.alt = a['data-en-alt'];
    if (el.name === 'a' && a.href) a.href = enBaglanti(a.href);
    if (a['data-sayfa']) a['data-sayfa'] = enBaglanti(a['data-sayfa']);
    // Dil düğmesinde etkin dil
    if (sinifVar(el, 'dil-secim')) {
      const sinif = (a.class || '').split(/\s+/).filter((s) => s && s !== 'aktif-dil');
      if (a['data-dil'] === 'en') sinif.push('aktif-dil');
      a.class = sinif.join(' ');
    }
  });
  return render(agac);
}
