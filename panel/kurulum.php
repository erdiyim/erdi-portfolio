<?php
// Tek seferlik kurulum: tabloları oluşturur ve yönetici hesabını açar.
// Hesap açıldıktan sonra kendini kilitler; yine de bu dosyayı sunucudan sil.

declare(strict_types=1);
require __DIR__ . '/inc/ortak.php';

oturum_baslat();
$hata = '';
$tamam = false;

try {
    tablolari_olustur();
    $kilitli = yonetici_var_mi();
} catch (Throwable $h) {
    sayfa_ust('Kurulum');
    echo '<main class="kutu dar"><h1>Kurulum</h1><p class="uyari">Veritabanına bağlanılamadı. config.php içindeki veritabanı bilgilerini kontrol et.</p></main>';
    sayfa_alt();
    exit;
}

if (!$kilitli && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    csrf_dogrula();
    $anahtar = (string) ($_POST['anahtar'] ?? '');
    $kullanici = trim((string) ($_POST['kullanici'] ?? ''));
    $sifre = (string) ($_POST['sifre'] ?? '');
    $sifre2 = (string) ($_POST['sifre2'] ?? '');
    $beklenen = (string) ayar('kurulum_anahtari');

    if ($beklenen === '' || strpos($beklenen, 'BURAYA_') === 0 || !hash_equals($beklenen, $anahtar)) {
        $hata = 'Kurulum anahtarı yanlış.';
    } elseif (!preg_match('/^[A-Za-z0-9_.-]{3,60}$/', $kullanici)) {
        $hata = 'Kullanıcı adı 3–60 karakter olmalı (harf, rakam, _ . -).';
    } elseif (mb_strlen($sifre) < 10) {
        $hata = 'Şifre en az 10 karakter olmalı.';
    } elseif (!hash_equals($sifre, $sifre2)) {
        $hata = 'Şifreler aynı değil.';
    } else {
        $ekle = vt()->prepare('INSERT INTO yoneticiler (kullanici, sifre_ozet, olusturma) VALUES (?, ?, NOW())');
        $ekle->execute([$kullanici, password_hash($sifre, PASSWORD_DEFAULT)]);
        $tamam = true;
        $kilitli = true;
    }
}

sayfa_ust('Kurulum');
echo '<main class="kutu dar"><h1>Panel kurulumu</h1>';

if ($tamam) {
    echo '<p class="basari">Yönetici hesabı oluşturuldu.</p>'
        . '<p><strong>Şimdi bu dosyayı (kurulum.php) sunucudan sil.</strong> Sonra <a href="index.php">giriş sayfasına</a> geç.</p>';
} elseif ($kilitli) {
    echo '<p>Kurulum daha önce tamamlanmış. Bu dosyayı (kurulum.php) sunucudan silebilirsin.</p>'
        . '<p><a href="index.php">Giriş sayfası</a></p>';
} else {
    if ($hata !== '') echo '<p class="uyari">' . e($hata) . '</p>';
    echo '<p>Tablolar hazır. Panele giriş için yönetici hesabını oluştur.</p>'
        . '<form method="post" class="form" autocomplete="off">'
        . '<input type="hidden" name="csrf" value="' . e(csrf_belirteci()) . '">'
        . '<label>Kurulum anahtarı (config.php\'deki)<input type="password" name="anahtar" required></label>'
        . '<label>Kullanıcı adı<input type="text" name="kullanici" required minlength="3" maxlength="60" value="' . e($_POST['kullanici'] ?? '') . '"></label>'
        . '<label>Şifre (en az 10 karakter)<input type="password" name="sifre" required minlength="10" autocomplete="new-password"></label>'
        . '<label>Şifre tekrar<input type="password" name="sifre2" required minlength="10" autocomplete="new-password"></label>'
        . '<button type="submit" class="dugme">Hesabı oluştur</button>'
        . '</form>';
}

echo '</main>';
sayfa_alt();
