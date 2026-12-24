// İletişim bilgilerinin tek kaynağı: form bölümü, alt bilgi, gizlilik metni ve llms.txt buradan okur.
export const EPOSTA = 'info@erdiocal.com';

// WhatsApp numarası: ülke koduyla, yalnızca rakam (ör. 905xxxxxxxxx).
// Boş bırakılırsa WhatsApp düğmesi ve gizlilik metnindeki WhatsApp bölümü hiç basılmaz.
export const WHATSAPP = '905319933035';

const ILK_MESAJ = {
  tr: 'Merhaba Erdi, sitenizden yazıyorum. ',
  en: "Hi Erdi, I'm writing from your website. ",
};
export const whatsappBaglantisi = (dil) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(ILK_MESAJ[dil])}`;
