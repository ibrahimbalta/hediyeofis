# Hediye Ofis — Rakip Analizi

> **Yöntem ve doğrulama notu.** Rakip sitelere doğrudan HTTP isteği (`curl`) bu ortamda 0 bayt döndürdü; sayfalar doğrudan okunamadı. Bilgiler web araması özetlerinden derlenmiştir (arama motoru kaynaklı özetler). Bu nedenle her madde şu şekilde işaretlenmiştir:
>
> - **Doğrulandı (arama özeti)**: Birden fazla arama sonucu / site adına atıfla özetlenen özellik. Siteyi birebir okuyarak teyit etmedik.
> - **Belirsiz**: Güvenilir kaynağa ulaşılamadı; varmış gibi sunulmaz.
>
> Rakiplerin tasarımı, metni veya kodu kopyalanmamıştır. Bu belge ürün kararı için bir fırsat analizidir; ticari iddia olarak kullanılmamalıdır.

## 1. İncelenen platformlar

| Platform | Tür | Odak |
|---|---|---|
| kutlarim.com.tr (Hediye Eşleştirme) | TR, ücretsiz araç | Hızlı grup çekilişi |
| yulasanta.com.tr | TR, ücretsiz araç | Secret Santa + çekiliş araç seti |
| momento.com.tr | TR, kurumsal | Ön ödemeli hediye kartı / çalışan ödüllendirme |
| mivento.com | TR, kurumsal | Satış teşvik, çalışan takdir, dijital hediye çeki |
| tembrica.com | Uluslararası, TR dil | Secret Santa + grup araçları |
| hushdraw.app | Uluslararası, TR dil | Hesapsız, şifreli eşleşme |
| joyzy.me | Uluslararası, TR dil | Çekiliş + istek listesi + anonim sohbet |

## 2. Karşılaştırma tablosu

Kısaltma: ✔ = Doğrulandı (arama özeti), ? = Belirsiz, ✘ = bulgu yok (yokluk iddiası değildir; bulunamadı anlamındadır).

| Kriter | Kutlarım | YulaSanta | Tembrica | Hushdraw | Joyzy | Momento / Mivento (farklı kategori) | **Hediye Ofis** |
|---|---|---|---|---|---|---|---|
| 1. Kullanıcı deneyimi | ✔ Link ile katılım; 30 kişiye kadar | ✔ Tarayıcıdan hızlı kullanım | ✔ Uygulama indirmeden tarayıcıda | ✔ Tek link, hesap yok | ✔ Hesap zorunlu değil | Kurumsal portal | Hesaplı, şirket odaklı, mobil öncelikli |
| 2. Tasarım kalitesi | ? | ? | ? | ✔ "scratch-off" açılış | ? | ? | Kendi tasarım dili (bordo/altın), animasyonlu zarf |
| 3. Etkinlik oluşturma | ✔ Grup adı, bütçe, gün | ? | ✔ Bütçe + tarih | ✔ Tek link ile oluşturma | ✔ Link ile grup | ✘ (çekiliş yok) | Sihirbaz, 9 etkinlik türü, departman kapsamı |
| 4. Çekiliş algoritması | ✔ Rastgele; yasaklı çift bilgisi belirsiz | ✔ Rastgele eşleştirme | ✔ Hariç tutulan çiftler, geçen yıl eşleşmeleri hariç tutma | ✔ Çift kısıtı; 3–200 kişi | ? | ✘ | Kriptografik rastgelelik, yasaklı çift, tekrar azaltma, departman kuralı, eşzamanlı koruma |
| 5. Çalışan yönetimi | ✘ | ✘ | ✘ | ✘ | ✘ | ✔ İK portalı (ödül/bütçe) | Rol, departman, toplu Excel aktarımı, davet |
| 6. Hediye tercihleri | ✔ İstek notu (üyelere) | ? | ✔ Wishlist + link | ✔ Wishlist | ✔ Akıllı wishlist, "ayır" özelliği | ✔ Kullanıcı kendi hediyesini seçer | Hobi, ilgi, renk, istenen/istenmeyen, not + öneri asistanı |
| 7. Gizlilik / güvenlik | ✔ Organizatör dahil kimse eşleşmeleri göremez | ? | ? | ✔ Eşleşmeler organizatörden de gizli | ✔ Sohbeti organizatör göremez | Kurumsal | Yöneticiye varsayılan gizli, çok kiracılı izolasyon, audit log, KVKK |
| 8. Mobil deneyim | ✔ "Bu cihazda hızlı çekiliş" | ? | ✔ Yüz yüze mod | ? | ? | ✔ QR/barkod, mobil kullanım | PWA, alt menü, push (yapılandırma ile) |
| 9. Bildirim | ? | ? | ? | ? | ✔ E-posta ile kişisel link/bildirim | ✔ SMS / e-posta kod iletimi | E-posta + uygulama içi + (opsiyonel) web push |
| 10. Şirket yönetimi | ✘ | ✘ | ✘ | ✘ | ✘ | ✔ Bütçe, raporlama, kurumsal kimlik | Roller, departman, rapor, abonelik, audit |
| 11. Ücretlendirme | ✔ Ücretsiz araç (kapsam belirsiz) | ✔ Ücretsiz | ? | ✔ Ücretsiz, reklamsız | ✔ Ücretsiz; affiliate geliri | Teklif / demo ile | Paketli SaaS (fiyatlar taslak, işletme onayı gerekir) |
| 12. Eksik / fırsat | Yıllık tekrar, kurumsal yönetim yok | Salt araç seti; kurumsal özellik yok | Şirket yönetimi yok | Hesapsız; kurumsal hesap/rol yok | AI öneri var; kurumsal yönetim yok | Gizli hediyeleşme çekirdeği yok | Aşağıda |

Kaynaklar (arama özetleri; doğrudan sayfa okunamadı): kutlarim.com.tr/hediye-cekilisi, yulasanta.com.tr/secret-santa, tembrica.com/tr/secret-santa, hushdraw.app/tr, joyzy.me/tr/yilbasi-cekilisi, momento.com.tr, mivento.com/tr.

## 3. Hediye Ofis'in avantajları (dürüst değerlendirme)

1. **Kurumsal katman**: Ücretsiz çekiliş araçları çoğunlukla tek seferlik; Hediye Ofis şirket hesabı, rol/yetki, departman, toplu aktarım ve denetim kaydı sunar.
2. **Gizlilik varsayılanı**: Yönetici eşleşmeleri göremez; sunucu tarafı çekiliş; atomik kilit ile tek seferlik sonuç (rakiplerden Hushdraw ve Kutlarım da organizatörden gizlilik iddia ediyor — bu bir fark değil, **eşik**).
3. **Akıllı eşleştirme**: Departman bazlı kurallar + geçmiş etkinlik tekrarını azaltma (Tembrica geçen yıl eşleşmelerini hariç tutmayı destekliyor; bizim farkımız şirket içi geçmişi otomatik kullanmamız ve kurallı eşleştirme).
4. **Tüm süreç**: Çekilişten sonra anonim mesajlaşma, hediye kartı, teslim takibi ve topluluk modülü (anonim sohbet Hushdraw/Joyzy'de de var — farkımız etkinlik kapanınca kapanan, yönetimden izole kurumsal akış).
5. **Yıl boyu etkinlik**: Doğum günü, bayram, takdir günü, hoş geldin gibi 9 etkinlik türü ve tekrarlayan etkinlikler.
6. **Türkiye'ye uyum**: KVKK aydınlatma/silme/dışa aktarma, TL fiyatlandırma, iyzico altyapısı hazırlığı.

## 4. Geliştirilecek alanlar / rakiplerde gördüğümüz fırsatlar

| Alan | Rakipte görülen | Bizdeki durum / karar |
|---|---|---|
| Hesapsız hızlı deneme | Hushdraw, Joyzy | **Ücretsiz Çekiliş Aracı** (`/ucretsiz-cekilis`) ile organik büyüme |
| İstek listesinde ürün linki / "ayır" | Tembrica, Joyzy | Yol haritası (v2) |
| Yapay zekâ hediye bulucu | Joyzy (belirtilen) | Şimdilik **kural tabanlı** öneri; AI sağlayıcı arayüzü hazır, entegre değil |
| "Aynı cihazda hızlı çekiliş" | Kutlarım, Tembrica | Yol haritası |
| Satın alınabilir dijital hediye kartı | Momento, Mivento | Kapsam dışı (ödeme/lisans gerekir); iş ortaklığı seçeneği |
| Çalışan takdir / ödül puanı | Mivento | Topluluk modülü (teşekkür/anı) ile kısmi; puan sistemi kapsam dışı |

## 5. Öncelikli ürün geliştirme planı

1. **Faz 2** — Akıllı eşleştirme, roller, departmanlar, etkinlik merkezi + sihirbaz.
2. **Faz 3** — Hediye önerisi, anonim mesajlaşma, hediye kartı, teslim takibi, topluluk.
3. **Faz 4** — Abonelik/ödeme (iyzico sandbox), PWA/push, tekrarlayan etkinlik ve hatırlatma, toplu aktarım.
4. **Faz 5** — SEO, ücretsiz çekiliş aracı, güvenlik/KVKK, otomatik testler.
5. **Sonraki** — İstek listesi linkleri ve "ayır", aynı cihazda hızlı mod, AI öneri sağlayıcısı, API/SSO (Enterprise).
