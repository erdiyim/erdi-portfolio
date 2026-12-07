<?php
// Mesaj işlemleri (yalnızca POST + CSRF): okundu, okunmadı, sil, tümünü okundu yap.

declare(strict_types=1);
require __DIR__ . '/inc/ortak.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    exit;
}
giris_gerekli();
csrf_dogrula();

$vt = vt();
$islem = (string) ($_POST['islem'] ?? '');
$id = (int) ($_POST['id'] ?? 0);

switch ($islem) {
    case 'okundu':
        $vt->prepare('UPDATE mesajlar SET okundu = 1 WHERE id = ?')->execute([$id]);
        break;
    case 'okunmadi':
        $vt->prepare('UPDATE mesajlar SET okundu = 0 WHERE id = ?')->execute([$id]);
        break;
    case 'sil':
        $vt->prepare('DELETE FROM mesajlar WHERE id = ?')->execute([$id]);
        break;
    case 'tumu_okundu':
        $vt->exec('UPDATE mesajlar SET okundu = 1 WHERE okundu = 0');
        break;
    default:
        http_response_code(400);
        exit('Bilinmeyen işlem.');
}

// Yalnızca panelin kendi listesine geri dön (açık yönlendirme olmasın)
$geri = (string) ($_POST['geri'] ?? 'index.php');
if (!preg_match('/^index\.php(\?[A-Za-z0-9_%=&.+\-]*)?$/', $geri)) {
    $geri = 'index.php';
}
header('Location: ' . $geri);
