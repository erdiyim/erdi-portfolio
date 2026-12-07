<?php
// Panelin ortak parçaları: ayarlar, veritabanı, oturum, CSRF, yardımcılar.
// PHP 7.4 ile uyumlu yazıldı (paylaşımlı hostinglerde sürüm değişebiliyor).

declare(strict_types=1);

if (!defined('PANEL_KOK')) {
    define('PANEL_KOK', dirname(__DIR__));
}

function ayar(string $anahtar)
{
    static $ayarlar = null;
    if ($ayarlar === null) {
        $dosya = PANEL_KOK . '/config.php';
        if (!is_file($dosya)) {
            http_response_code(500);
            exit('config.php bulunamadı. config.ornek.php dosyasını config.php olarak kopyalayıp doldurun.');
        }
        $ayarlar = require $dosya;
        date_default_timezone_set($ayarlar['saat_dilimi'] ?? 'Europe/Istanbul');
    }
    return $ayarlar[$anahtar] ?? null;
}

function vt(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . ayar('db_host') . ';dbname=' . ayar('db_ad') . ';charset=utf8mb4';
        $pdo = new PDO($dsn, ayar('db_kullanici'), ayar('db_sifre'), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        // Veritabanı saati de İstanbul olsun (NOW() karşılaştırmaları için)
        $pdo->exec("SET time_zone = '" . (new DateTime())->format('P') . "'");
    }
    return $pdo;
}

/** IP adresinin tuzlu özeti: spam/deneme sınırı için; IP açık saklanmaz. */
function ip_ozet(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return hash('sha256', ayar('ip_tuzu') . '|' . $ip);
}

function e($metin): string
{
    return htmlspecialchars((string) $metin, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Panel sayfaları için güvenlik başlıkları. Arama motorları paneli dizine eklemesin. */
function panel_basliklari(): void
{
    header('X-Robots-Tag: noindex, nofollow');
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    header('Cache-Control: no-store');
}

function oturum_baslat(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('panel_oturum');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

function giris_yapmis_mi(): bool
{
    oturum_baslat();
    return !empty($_SESSION['yonetici_id']);
}

function giris_gerekli(): void
{
    if (!giris_yapmis_mi()) {
        header('Location: index.php');
        exit;
    }
}

function csrf_belirteci(): string
{
    oturum_baslat();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_dogrula(): void
{
    oturum_baslat();
    $gelen = $_POST['csrf'] ?? '';
    if (!is_string($gelen) || empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $gelen)) {
        http_response_code(400);
        exit('Geçersiz istek (CSRF). Sayfayı yenileyip tekrar deneyin.');
    }
}

/** Tablolar yoksa oluşturur. kurulum.php çağırır; birden çok kez çalışması zararsızdır. */
function tablolari_olustur(): void
{
    $vt = vt();
    $vt->exec("CREATE TABLE IF NOT EXISTS mesajlar (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        ad VARCHAR(120) NOT NULL,
        email VARCHAR(190) NOT NULL,
        mesaj TEXT NOT NULL,
        dil CHAR(2) NOT NULL DEFAULT 'tr',
        kaynak VARCHAR(255) NULL,
        ip_ozet CHAR(64) NOT NULL,
        tarayici VARCHAR(255) NULL,
        okundu TINYINT(1) NOT NULL DEFAULT 0,
        olusturma DATETIME NOT NULL,
        INDEX idx_olusturma (olusturma),
        INDEX idx_okundu (okundu),
        INDEX idx_ip_zaman (ip_ozet, olusturma)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

    $vt->exec("CREATE TABLE IF NOT EXISTS yoneticiler (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        kullanici VARCHAR(60) NOT NULL UNIQUE,
        sifre_ozet VARCHAR(255) NOT NULL,
        olusturma DATETIME NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

    $vt->exec("CREATE TABLE IF NOT EXISTS giris_denemeleri (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        ip_ozet CHAR(64) NOT NULL,
        zaman DATETIME NOT NULL,
        INDEX idx_ip_zaman (ip_ozet, zaman)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

function yonetici_var_mi(): bool
{
    return (int) vt()->query('SELECT COUNT(*) FROM yoneticiler')->fetchColumn() > 0;
}

/** Ortak sayfa iskeleti */
function sayfa_ust(string $baslik): void
{
    panel_basliklari();
    echo '<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8">'
        . '<meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<meta name="robots" content="noindex, nofollow">'
        . '<title>' . e($baslik) . ' · Panel</title>'
        . '<link rel="stylesheet" href="stil.css"></head><body>';
}

function sayfa_alt(): void
{
    echo '</body></html>';
}
