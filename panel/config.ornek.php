<?php
// Panel ayarları ÖRNEĞİ. Sunucuda bu dosyanın kopyası "config.php" adıyla durur ve gerçek değerleri taşır.
// config.php repoya girmez (.gitignore); şifreleri yalnızca sunucudaki dosyaya sen yazarsın.
return [
    // cPanel → MySQL Veritabanları'nda oluşturulan veritabanı ve kullanıcı
    'db_host' => 'localhost',
    'db_ad' => 'KULLANICI_panel',
    'db_kullanici' => 'KULLANICI_panel',
    'db_sifre' => 'BURAYA_VERITABANI_SIFRESI',

    // IP adresleri açık saklanmaz; bu tuzla karıştırılıp özetlenir (spam sınırı için yeterli, kişiyi göstermez).
    // Uzun, rastgele bir metin yaz ve bir daha değiştirme (değişirse eski özetler eşleşmez, sorun olmaz).
    'ip_tuzu' => 'BURAYA_RASTGELE_UZUN_BIR_METIN',

    // kurulum.php'de yönetici hesabı açarken istenir; kurulumu senden başkası yapamasın diye.
    // Kurulum bitince kurulum.php sunucudan silinir, bu değerin bir önemi kalmaz.
    'kurulum_anahtari' => 'BURAYA_KURULUM_ICIN_GECICI_BIR_ANAHTAR',

    // Formun gönderilebileceği siteler (CORS)
    'izinli_kaynaklar' => [
        'https://www.erdiocal.com',
        'https://erdiocal.com',
    ],

    'saat_dilimi' => 'Europe/Istanbul',
];
