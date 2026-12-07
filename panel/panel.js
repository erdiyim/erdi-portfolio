// Silme gibi geri alınamayan işlemlerden önce onay sor (CSP satır içi betiğe izin vermediği için ayrı dosya)
document.querySelectorAll('form[data-onay]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
        if (!window.confirm(f.getAttribute('data-onay'))) e.preventDefault();
    });
});
