# Hediye Ofis — Geliştirme Planı

Bu belge Faz 1–5 kapsamını ve bilinen sınırlamaları özetler.

## Faz Durumu

| Faz | Kapsam | Durum |
|---|---|---|
| 1 | Rakip analizi (`docs/rakip-analizi.md`), mevcut proje analizi, pazarlama metni doğrulaması | Tamamlandı |
| 2 | Prisma Migrate geçişi, RBAC (6 rol), Akıllı Eşleştirme (Macar + kademeli), Departmanlar, Şirket Ayarları, Etkinlik Merkezi & 6 adımlı Sihirbaz, Gizemli Zarf 2.0 temaları, Paket Limitleri | Tamamlandı |
| 3 | Kural tabanlı Hediye Öneri Asistanı, Anonim Mesajlaşma, Dijital Hediye Kartları (6 tema + yazdır/PDF), 4 adımlı Teslimat Takibi, Topluluk Panosu | Tamamlandı |
| 4 | Modüler iyzico Checkout Form altyapısı, `/abonelik`, PWA v2 + `/offline`, Web Push (`web-push`), Cron (hatırlatma, tekrarlayan etkinlik, KVKK bakım), Excel/CSV Toplu Davet | Tamamlandı |
| 5 | Ücretsiz Hızlı Çekiliş (`/ucretsiz-cekilis`, `/cekilis/[token]`), SEO (`sitemap`, `robots`, `opengraph-image`, JSON-LD), Güvenlik başlıkları & giriş rate-limit, KVKK (`/kvkk`, `/gizlilik`, veri indir, hesap sil), Vitest birim + API testleri, Dokümantasyon | Tamamlandı |

## Bilinen Sınırlamalar

- **Ödeme (iyzico):** Canlı/sandbox anahtarları olmadan gerçek ödeme akışı doğrulanmadı; anahtarlar yoksa `/api/billing/checkout` güvenli biçimde `503` döner. PayTR uygulanmadı.
- **Fiyatlar:** `src/modules/billing/plans.ts` içindeki fiyatlar yer tutucudur; ticari onay gerektirir.
- **AI Hediye Önerisi:** Kural tabanlı katalog aktiftir; AI sağlayıcısı entegre edilmedi.
- **Topluluk Fotoğrafları:** Nesne depolama (S3/R2) gereksinimi nedeniyle kapsam dışı bırakıldı.
- **Rate Limiter:** Tek sunucu için bellek içi; yatay ölçeklemede Redis gerekir.
- **Playwright E2E:** Çevrimdışı ortamda tarayıcı ikilisi indirilemediğinden Vitest birim + veritabanı + API rota entegrasyon testleriyle doğrulama yapıldı.
