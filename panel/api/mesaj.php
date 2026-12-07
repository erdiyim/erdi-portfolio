<?php
// İletişim formunun mesajı kaydettiği uç nokta. erdiocal.com'daki form (public/app.js) buraya JSON gönderir.
// Mail bildirimi EmailJS ile ayrıca gidiyor; bu uç nokta yalnızca kaydeder.

declare(strict_types=1);
require __DIR__ . '/../inc/ortak.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

function cevap(int $kod, array $govde): void
{
    http_response_code($kod);
    echo json_encode($govde, JSON_UNESCAPED_UNICODE);
    exit;
}

// CORS: yalnızca izinli sitelerden
$kaynak = $_SERVER['HTTP_ORIGIN'] ?? '';
$izinli = in_array($kaynak, ayar('izinli_kaynaklar') ?: [], true);
if ($izinli) {
    header('Access-Control-Allow-Origin: ' . $kaynak);
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code($izinli ? 204 : 403);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    cevap(405, ['ok' => false, 'hata' => 'yontem']);
}
if (!$izinli) {
    cevap(403, ['ok' => false, 'hata' => 'kaynak']);
}

$ham = file_get_contents('php://input', false, null, 0, 20000);
$veri = json_decode($ham ?: '', true);
if (!is_array($veri)) {
    cevap(400, ['ok' => false, 'hata' => 'bicim']);
}

// Bal küpü: botlar gizli "website" alanını doldurur. Bota hata vermeyiz, sessizce "tamam" deriz.
if (!empty($veri['website'])) {
    cevap(200, ['ok' => true]);
}

$temizle = function ($deger, int $sinir): string {
    $metin = is_string($deger) ? trim($deger) : '';
    $metin = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $metin) ?? '';
    return mb_substr($metin, 0, $sinir);
};

$ad = $temizle($veri['ad'] ?? '', 120);
$email = $temizle($veri['email'] ?? '', 190);
$mesaj = $temizle($veri['mesaj'] ?? '', 5000);
$dil = ($veri['dil'] ?? '') === 'en' ? 'en' : 'tr';
$sayfa = $temizle($veri['sayfa'] ?? '', 255);

if ($ad === '' || $mesaj === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    cevap(422, ['ok' => false, 'hata' => 'eksik']);
}

try {
    $vt = vt();
    $ip = ip_ozet();

    // Aynı kaynaktan 10 dakikada en fazla 5 mesaj
    $say = $vt->prepare('SELECT COUNT(*) FROM mesajlar WHERE ip_ozet = ? AND olusturma > (NOW() - INTERVAL 10 MINUTE)');
    $say->execute([$ip]);
    if ((int) $say->fetchColumn() >= 5) {
        cevap(429, ['ok' => false, 'hata' => 'cok_fazla']);
    }

    $ekle = $vt->prepare('INSERT INTO mesajlar (ad, email, mesaj, dil, kaynak, ip_ozet, tarayici, olusturma)
                          VALUES (?, ?, ?, ?, ?, ?, ?, NOW())');
    $ekle->execute([
        $ad,
        $email,
        $mesaj,
        $dil,
        $sayfa !== '' ? $sayfa : null,
        $ip,
        mb_substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255),
    ]);
} catch (Throwable $h) {
    error_log('panel/api/mesaj.php: ' . $h->getMessage());
    cevap(500, ['ok' => false, 'hata' => 'sunucu']);
}

cevap(201, ['ok' => true]);
