// Üst menü ve alt bilgi aynı listeyi kullanır. kok: ana sayfa dışındaki sayfalarda '/', ana sayfada ''.
export const menu = (kok = '') => [
  { href: `${kok}#projeler`, tr: 'İşler', en: 'Work' },
  { href: `${kok}#hizmetler`, tr: 'Hizmetler', en: 'Services' },
  { href: '/hakkimda/', tr: 'Hakkımda', en: 'About' },
  { href: `${kok}#kesifler`, tr: 'Yazılar', en: 'Writing' },
];
