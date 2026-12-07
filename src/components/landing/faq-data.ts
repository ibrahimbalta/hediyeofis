export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: "Şirket yöneticisi kimin kime çıktığını görebilir mi?",
    a: "Hayır. Hediye Ofis gizlilik prensibi gereği çekiliş sonuçları sunucu tarafında kilitlenir ve yönetici dahil hiç kimse diğer çalışanların eşleşmelerini göremez. Her çalışan yalnızca kendi eşleşmesini görüntüler.",
  },
  {
    q: "Aynı kişiler bir önceki yıl eşleştiyse tekrar eşleşir mi?",
    a: "Algoritmamız aynı şirketteki önceki etkinlik eşleşmelerini otomatik olarak kontrol eder ve matematiksel olarak mümkün olduğu sürece hiçbir eşleşmeyi tekrarlamaz.",
  },
  {
    q: "Bazı çalışanların birbirine çıkmamasını sağlayabilir miyiz?",
    a: "Evet. Şirket yöneticisi çekiliş öncesinde etkinlik detay ekranından yasaklı eşleşme kuralları tanımlayabilir (ör. eşler veya yakın ekip yöneticileri).",
  },
  {
    q: "Hediye tercihlerimi herkes görebilir mi?",
    a: "Hayır. Hobileriniz, sevdiğiniz renkler, istediğiniz veya sevmediğiniz hediyeler yalnızca ilgili etkinlikte size hediye alacak kişiye gösterilir.",
  },
  {
    q: "Mobil cihazlarda uygulama gibi kullanabilir miyiz?",
    a: "Evet. Hediye Ofis mobil öncelikli olarak tasarlanmıştır ve PWA (Progressive Web App) desteği sayesinde telefonunuzun ana ekranına eklenerek uygulama gibi kullanılabilir.",
  },
];
