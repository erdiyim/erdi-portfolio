"""latin-ext fontlarını sitede gerçekten kullanılan karakterlere indirir.

Türkçe'nin latin dosyasında olmayan harfleri (Ğ ğ İ Ş ş) ve ₺ dışında latin-ext
aralığından hiçbir karakter kullanılmıyor; Google Fonts'un latin-ext dosyaları ise
yüzlerce glif taşıyor (Inter: 84 KB). Değişken font eksenleri (ağırlık) korunur.

Kullanım (proje kökünden):  python tools/fontlar/kucult.py
Gerekenler:                  pip install fonttools brotli

Yeni bir latin-ext karakteri gerekirse KARAKTERLER'e ekleyin ve src/styles/fonts.css
içindeki latin-ext unicode-range'lerini de güncelleyin. Betik public/fonts'taki
dosyayı yerinde küçültür; daha önce atılmış bir glifi geri getirmek için önce
orijinal dosyayı geri alın:  git show e3d6699:public/fonts/<dosya> > public/fonts/<dosya>
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

KARAKTERLER = "ĞğİŞş₺"
DOSYALAR = [
    "inter-latin-ext.woff2",
    "jetbrains-mono-latin-ext.woff2",
    "caveat-latin-ext.woff2",
]
KLASOR = Path(__file__).resolve().parents[2] / "public" / "fonts"


def kucult(yol: Path) -> None:
    once = yol.stat().st_size
    secenek = subset.Options()
    secenek.flavor = "woff2"
    secenek.layout_features = ["*"]  # kerning, işaretler vb. korunsun
    secenek.name_IDs = ["*"]
    secenek.notdef_outline = True
    font = TTFont(yol)
    alt = subset.Subsetter(options=secenek)
    alt.populate(unicodes=[ord(c) for c in KARAKTERLER])
    alt.subset(font)
    eksik = [c for c in KARAKTERLER if ord(c) not in font.getBestCmap()]
    font.save(yol)
    sonra = yol.stat().st_size
    not_ = f"  (fontta olmayan: {''.join(eksik)})" if eksik else ""
    print(f"{yol.name}: {once:,} → {sonra:,} bayt{not_}")


if __name__ == "__main__":
    for ad in DOSYALAR:
        kucult(KLASOR / ad)
