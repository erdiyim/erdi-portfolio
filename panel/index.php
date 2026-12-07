<?php
// Panel: giriş yapılmamışsa giriş formu, yapılmışsa mesaj listesi.

declare(strict_types=1);
require __DIR__ . '/inc/ortak.php';

oturum_baslat();

// ---------- GİRİŞ ----------
if (!giris_yapmis_mi()) {
    $hata = '';
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        csrf_dogrula();
        $vt = vt();
        $ip = ip_ozet();

        // 15 dakikada 5 hatalı deneme: geçici kilit
        $say = $vt->prepare('SELECT COUNT(*) FROM giris_denemeleri WHERE ip_ozet = ? AND zaman > (NOW() - INTERVAL 15 MINUTE)');
        $say->execute([$ip]);
        if ((int) $say->fetchColumn() >= 5) {
            $hata = 'Çok fazla hatalı deneme. 15 dakika sonra tekrar dene.';
        } else {
            $kullanici = trim((string) ($_POST['kullanici'] ?? ''));
            $sifre = (string) ($_POST['sifre'] ?? '');
            $bul = $vt->prepare('SELECT id, sifre_ozet FROM yoneticiler WHERE kullanici = ?');
            $bul->execute([$kullanici]);
            $y = $bul->fetch();
            // Kullanıcı yoksa da aynı süreyi harca: kullanıcı adının var olup olmadığı anlaşılmasın
            $ozet = $y ? $y['sifre_ozet'] : password_hash('kullanici-yok', PASSWORD_DEFAULT);
            if ($y && password_verify($sifre, $ozet)) {
                session_regenerate_id(true);
                $_SESSION['yonetici_id'] = (int) $y['id'];
                $_SESSION['csrf'] = bin2hex(random_bytes(32));
                $vt->prepare('DELETE FROM giris_denemeleri WHERE ip_ozet = ?')->execute([$ip]);
                if (password_needs_rehash($y['sifre_ozet'], PASSWORD_DEFAULT)) {
                    $vt->prepare('UPDATE yoneticiler SET sifre_ozet = ? WHERE id = ?')
                       ->execute([password_hash($sifre, PASSWORD_DEFAULT), $y['id']]);
                }
                header('Location: index.php');
                exit;
            }
            $vt->prepare('INSERT INTO giris_denemeleri (ip_ozet, zaman) VALUES (?, NOW())')->execute([$ip]);
            $hata = 'Kullanıcı adı ya da şifre yanlış.';
        }
    }

    sayfa_ust('Giriş');
    echo '<main class="kutu dar"><h1>Panel</h1>';
    if ($hata !== '') echo '<p class="uyari">' . e($hata) . '</p>';
    echo '<form method="post" class="form">'
        . '<input type="hidden" name="csrf" value="' . e(csrf_belirteci()) . '">'
        . '<label>Kullanıcı adı<input type="text" name="kullanici" required autocomplete="username"></label>'
        . '<label>Şifre<input type="password" name="sifre" required autocomplete="current-password"></label>'
        . '<button type="submit" class="dugme">Giriş yap</button>'
        . '</form></main>';
    sayfa_alt();
    exit;
}

// ---------- MESAJLAR ----------
$vt = vt();
$filtre = ($_GET['filtre'] ?? '') === 'okunmamis' ? 'okunmamis' : 'tumu';
$ara = trim((string) ($_GET['ara'] ?? ''));
$sayfa = max(1, (int) ($_GET['s'] ?? 1));
$boyut = 20;

$kosullar = [];
$degerler = [];
if ($filtre === 'okunmamis') $kosullar[] = 'okundu = 0';
if ($ara !== '') {
    $kosullar[] = '(ad LIKE ? OR email LIKE ? OR mesaj LIKE ?)';
    $kalip = '%' . addcslashes($ara, '%_\\') . '%';
    array_push($degerler, $kalip, $kalip, $kalip);
}
$where = $kosullar ? 'WHERE ' . implode(' AND ', $kosullar) : '';

$say = $vt->prepare("SELECT COUNT(*) FROM mesajlar $where");
$say->execute($degerler);
$toplam = (int) $say->fetchColumn();
$sayfaSayisi = max(1, (int) ceil($toplam / $boyut));
$sayfa = min($sayfa, $sayfaSayisi);

$liste = $vt->prepare("SELECT * FROM mesajlar $where ORDER BY olusturma DESC, id DESC LIMIT $boyut OFFSET " . (($sayfa - 1) * $boyut));
$liste->execute($degerler);
$mesajlar = $liste->fetchAll();

$okunmamis = (int) $vt->query('SELECT COUNT(*) FROM mesajlar WHERE okundu = 0')->fetchColumn();
$csrf = csrf_belirteci();
$geri = 'index.php?' . http_build_query(array_filter(['filtre' => $filtre === 'okunmamis' ? 'okunmamis' : null, 'ara' => $ara ?: null, 's' => $sayfa > 1 ? $sayfa : null]));

$link = function (array $degis) use ($filtre, $ara): string {
    $p = array_merge(['filtre' => $filtre === 'okunmamis' ? 'okunmamis' : null, 'ara' => $ara !== '' ? $ara : null], $degis);
    return 'index.php?' . http_build_query(array_filter($p, function ($v) { return $v !== null && $v !== ''; }));
};

sayfa_ust('Mesajlar');
echo '<header class="ust"><strong>Panel</strong><span class="rozet">' . $okunmamis . ' okunmamış</span>'
    . '<form method="post" action="cikis.php"><input type="hidden" name="csrf" value="' . e($csrf) . '"><button class="bag">Çıkış</button></form></header>';
echo '<main class="kutu">';

echo '<nav class="araclar">'
    . '<a class="sekme' . ($filtre === 'tumu' ? ' aktif' : '') . '" href="' . e($link(['filtre' => null, 's' => null])) . '">Tümü</a>'
    . '<a class="sekme' . ($filtre === 'okunmamis' ? ' aktif' : '') . '" href="' . e($link(['filtre' => 'okunmamis', 's' => null])) . '">Okunmamış (' . $okunmamis . ')</a>'
    . '<form method="get" class="ara">'
    . ($filtre === 'okunmamis' ? '<input type="hidden" name="filtre" value="okunmamis">' : '')
    . '<input type="search" name="ara" placeholder="Ad, e-posta ya da mesajda ara" value="' . e($ara) . '"><button class="dugme kucuk">Ara</button></form>';
if ($okunmamis > 0) {
    echo '<form method="post" action="islem.php"><input type="hidden" name="csrf" value="' . e($csrf) . '">'
        . '<input type="hidden" name="islem" value="tumu_okundu"><input type="hidden" name="geri" value="' . e($geri) . '">'
        . '<button class="bag">Tümünü okundu yap</button></form>';
}
echo '</nav>';

if (!$mesajlar) {
    echo '<p class="bos">' . ($ara !== '' || $filtre === 'okunmamis' ? 'Bu filtreyle mesaj yok.' : 'Henüz mesaj yok.') . '</p>';
}

foreach ($mesajlar as $m) {
    $okundu = (int) $m['okundu'] === 1;
    $tarih = (new DateTime($m['olusturma']))->format('d.m.Y H:i');
    $konu = rawurlencode('Re: erdiocal.com iletişim formu');
    $govde = rawurlencode("\n\n---\n" . $m['ad'] . ' (' . $tarih . "):\n" . $m['mesaj']);
    echo '<article class="mesaj' . ($okundu ? '' : ' yeni') . '">'
        . '<div class="mesaj-ust"><div><strong>' . e($m['ad']) . '</strong> <a href="mailto:' . e($m['email']) . '">' . e($m['email']) . '</a></div>'
        . '<div class="kunye">' . e($tarih) . ' · ' . e(strtoupper($m['dil'])) . '</div></div>'
        . '<p class="mesaj-metin">' . nl2br(e($m['mesaj'])) . '</p>'
        . '<div class="mesaj-alt">'
        . '<a class="dugme kucuk" href="mailto:' . e($m['email']) . '?subject=' . $konu . '&amp;body=' . $govde . '">Yanıtla</a>'
        . '<form method="post" action="islem.php"><input type="hidden" name="csrf" value="' . e($csrf) . '">'
        . '<input type="hidden" name="id" value="' . (int) $m['id'] . '"><input type="hidden" name="geri" value="' . e($geri) . '">'
        . '<input type="hidden" name="islem" value="' . ($okundu ? 'okunmadi' : 'okundu') . '">'
        . '<button class="bag">' . ($okundu ? 'Okunmadı yap' : 'Okundu işaretle') . '</button></form>'
        . '<form method="post" action="islem.php" data-onay="Bu mesaj kalıcı olarak silinsin mi?"><input type="hidden" name="csrf" value="' . e($csrf) . '">'
        . '<input type="hidden" name="id" value="' . (int) $m['id'] . '"><input type="hidden" name="geri" value="' . e($geri) . '">'
        . '<input type="hidden" name="islem" value="sil"><button class="bag tehlike">Sil</button></form>'
        . '</div></article>';
}

if ($sayfaSayisi > 1) {
    echo '<nav class="sayfalar">';
    if ($sayfa > 1) echo '<a href="' . e($link(['s' => $sayfa - 1])) . '">← Yeni</a>';
    echo '<span>' . $sayfa . ' / ' . $sayfaSayisi . '</span>';
    if ($sayfa < $sayfaSayisi) echo '<a href="' . e($link(['s' => $sayfa + 1])) . '">Eski →</a>';
    echo '</nav>';
}

echo '</main><script src="panel.js"></script>';
sayfa_alt();
