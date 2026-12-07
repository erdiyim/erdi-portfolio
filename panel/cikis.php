<?php
declare(strict_types=1);
require __DIR__ . '/inc/ortak.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    csrf_dogrula();
    oturum_baslat();
    $_SESSION = [];
    $p = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires' => time() - 3600,
        'path' => $p['path'],
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_destroy();
}
header('Location: index.php');
