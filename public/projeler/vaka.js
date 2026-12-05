// Vaka çalışması sayfaları: her dilin kendi adresi var (/projeler/x/ ve /en/projeler/x/).
// Dil düğmesi <link rel="alternate" hreflang> ile verilen diğer dildeki sayfaya gider; tercih ana siteyle ortak hatırlanır.
(function () {
    var dil = document.documentElement.lang === 'en' ? 'en' : 'tr', hedef = dil === 'tr' ? 'en' : 'tr';
    try { localStorage.setItem('dil', dil); } catch (e) {}
    document.getElementById('dilBtn').addEventListener('click', function () {
        var alt = document.querySelector('link[rel="alternate"][hreflang="' + hedef + '"]');
        try { localStorage.setItem('dil', hedef); } catch (e) {}
        if (alt) location.href = new URL(alt.href).pathname;
    });
})();