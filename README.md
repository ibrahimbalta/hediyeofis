# Hediye Ofis

> **Ofiste mutluluk paylaşılır!**

**Hediye Ofis**, şirketlerin yıl boyunca çalışanları arasında gizli hediyeleşme, sürpriz, takdir ve kurumsal mutluluk etkinlikleri düzenleyebileceği modern, güvenli ve çok kiracılı (multi-tenant) bir SaaS platformudur.

## Temel Modüller

- **Akıllı Hediye Eşleştirme Motoru (`src/modules/draw/`):** `node:crypto` kriptografik rastgeleliği, 400 kişiye kadar optimal minimum maliyetli eşleştirme (Macar algoritması), 400+ için kademeli artıran yol algoritması; kendine eşleşme engeli, yasaklı çiftler, geçmiş yıl tekrarlarını azaltma, departman bazlı kurallar (`CROSS_DEPARTMENT`, `SAME_DEPARTMENT`), atomik veritabanı kilidi ve yöneticiye dahi kapalı sonuç gizliliği.
- **Etkinlik Merkezi ve 6 Adımlı Sihirbaz (`/etkinlikler`, `/etkinlikler/yeni`):** 9 etkinlik türü (Secret Santa, Yılbaşı, Doğum Günü, Bayram, Çalışan Takdir Günü, Hoş Geldin, Ekip Sürprizleri, Özel Günler, Serbest Hediyeleşme), her türe özel zarf teması ve departman kapsamı.
- **Gizemli Zarf 2.0 (`/etkinlikler/[id]/zarf`):** Etkinlik temasına özel 3D zarf açılışı, Hediye Ofis armalı mühür, konfeti efekti; eşleşme bilgisi güvenlik gereği yalnızca *"Zarfı Aç"* tıklandığında sunucudan çekilir.
- **Hediye Öneri Asistanı (`/api/events/[id]/suggestions`):** Hobiler, ilgi alanları, renkler, istenen/istenmeyen hediyeler ve bütçe aralığına göre kural tabanlı öneriler (`SuggestionProvider` arayüzü gelecekteki AI entegrasyonuna hazırdır).
- **Gizli Mesajlaşma (`/etkinlikler/[id]/mesajlar`):** Veren ve alan arasında kimlik gizliliğini koruyan anonim sohbet (etkinlik kapanınca kilitlenir, 5/dk + 30/gün hız sınırı).
- **Dijital Hediye Kartları (`/etkinlikler/[id]/kart`):** 6 tema, yazdırılabilir/PDF kart görünümü ve paylaşım.
- **Hediye Teslim Takibi:** 4 aşamalı teslimat adımı (`Hazırlanıyor → Alındı → Paketlendi → Teslim Edildi`), alıcı onay bildirimi ve yönetici için anonim toplu istatistikler.
- **Hediye Ofis Topluluk (`/etkinlikler/[id]/topluluk`):** İsteğe bağlı teşekkür/anı panosu ve yöneticilere özel etkinlik değerlendirme özeti.
- **Kurumsal Yönetim & RBAC:** 6 rol (`OWNER`, `ADMIN`, `HR_MANAGER`, `EVENT_MANAGER`, `DEPARTMENT_MANAGER`, `EMPLOYEE`), departman yönetimi (`/sirket-ayarlari`), Excel/CSV toplu davet (`/davetler`), Recharts İK analitiği (`/yonetici`).
- **Abonelik & Ödeme Altyapısı (`/abonelik`):** `FREE`, `STARTER`, `PRO`, `ENTERPRISE` paket limitleri ve modüler iyzico Checkout Form (`IYZWSv2`) entegrasyonu.
- **Ücretsiz Hızlı Çekiliş Aracı (`/ucretsiz-cekilis`):** Hesap açmadan 3–50 kişi arasında gizli kura ve kişisel zarf bağlantıları.
- **Güvenlik, KVKK & SEO:** Çok kiracılı izolasyon, güvenlik başlıkları, giriş brute-force koruması, `/kvkk`, `/gizlilik`, veri dışa aktarma (`GET /api/profile/export`), hesap anonimleştirme (`DELETE /api/profile`), `sitemap.xml`, `robots.txt`, dinamik Open Graph görseli ve JSON-LD.

## Paketler ve Limitler

> **Not:** Aşağıdaki TL fiyatları geliştirme aşaması için **yer tutucu (placeholder)** değerlerdir; canlı satış öncesinde işletme tarafından onaylanmalıdır.

| Paket | Çalışan Limiti | Aktif Etkinlik | Aylık Fiyat (Taslak) | Öne Çıkan Özellikler |
|---|---|---|---|---|
| **FREE** | 10 | 1 | Ücretsiz | Temel çekiliş, gizemli zarf, hediye tercihleri |
| **STARTER** | 25 | 5 | 990 TL / ay | + Excel toplu davet, raporlama, tekrarlayan etkinlik |
| **PRO** | 100 | Sınırsız | 2.490 TL / ay | + Departmanlar, akıllı kurallar, öneri asistanı, topluluk |
| **ENTERPRISE** | Sınırsız | Sınırsız | Özel teklif | + Özel marka rengi, kurumsal destek |

## Kurulum ve Çalıştırma

```bash
npm install
cp .env.example .env
# Yerel PostgreSQL için:
npx prisma dev -n hediyeofis
# Migration ve Prisma Client:
npm run db:deploy
npm run db:generate
# Geliştirme sunucusu:
npm run dev
```

Zamanlanmış görevler (`vercel.json` veya harici cron ile `Authorization: Bearer <CRON_SECRET>`):
- `GET /api/cron/reminders`
- `GET /api/cron/recurring`
- `GET /api/cron/maintenance`

## Testler

```bash
npm test          # Vitest birim + veritabanı + API entegrasyon testleri
npm run build     # Next.js üretim derlemesi ve TypeScript kontrolü
npm run lint      # ESLint kontrolü
```

## Dokümantasyon

- [Rakip Analizi](docs/rakip-analizi.md)
- [Geliştirme Planı ve Sınırlamalar](docs/gelistirme-plani.md)
- [Güvenlik ve IDOR/BOLA İncelemesi](docs/guvenlik-incelemesi.md)

## Bilinen Sınırlamalar / Yapılandırma Gerektirenler

- **iyzico Ödeme:** `IYZICO_API_KEY` ve `IYZICO_SECRET_KEY` tanımlanmadan online ödeme devre dışıdır (503 döner, fatura oluşturmaz). Gerçek sandbox anahtarlarıyla uçtan uca ödeme testi henüz yapılmamıştır. PayTR entegrasyonu henüz eklenmemiştir.
- **Hediye Önerileri:** Kural tabanlı Türkçe katalog ile çalışır; harici AI servisi çağrılmaz (`SuggestionProvider` arayüzü gelecekteki AI entegrasyonu için hazırdır).
- **Web Push:** `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` ve `VAPID_SUBJECT` tanımlandığında aktif olur.
- **Topluluk Fotoğrafları:** Nesne depolama (S3/R2) gereksinimi nedeniyle fotoğraf yükleme henüz eklenmemiştir.
- **Hız Sınırlandırma (Rate Limiting):** Bellek içi (`Map`) çalışır; çoklu sunucu dağıtımında Redis tabanlı katman önerilir.
- **CSP Başlığı:** Temel güvenlik başlıkları eklendi; katı Content-Security-Policy (CSP) dağıtım ortamına göre ayrıca yapılandırılmalıdır.
- **Doğum Günü Tek Kişi Modu & Enterprise API:** Yol haritasındadır.
