# SECURITY CHANGELOG

Bu dosya Surprillo projesinde yapılan tüm güvenlik denetimi ve sertleştirme değişikliklerini kaydeder.

## [2026-12-11] — Tam Güvenlik Denetimi & İyileştirme

### Güvenlik Düzeltmeleri (Fixed)
* **[HIGH · A04/A10] Fail-closed Şifre Sıfırlama Sırrı (`src/lib/password-reset.ts`):** Üretim ortamında (`NODE_ENV === "production"`) `AUTH_SECRET` / `NEXTAUTH_SECRET` eksikse sabit fallback metni kullanmak yerine hata fırlatacak şekilde güncellendi.
* **[HIGH · A01] Yetkisiz Fatura Oluşturma Koruması (`src/app/api/billing/quote-request/route.ts`):** Teklif talebi sırasında şirket adına `PENDING` fatura oluşturma işlemi yalnızca `billing.manage` yetkisine sahip kullanıcılara sınırlandı.
* **[MEDIUM · A08] Atomik Ödeme Webhook Kilidi (`src/app/api/billing/webhook/stripe/route.ts`, `src/app/api/billing/callback/iyzico/route.ts`):** Eşzamanlı tekrar denemelere (race condition) karşı `$transaction` içinde koşullu `updateMany` kilidi ve Stripe tarafında `metadata.companyId` doğrulaması eklendi.
* **[MEDIUM · A05/A06] Dosya Yükleme Sertleştirmesi (`src/app/api/companies/[companyId]/invitations/import/route.ts`):** `.xlsx` için ZIP/OOXML magic-byte (`PK\x03\x04`) doğrulaması, `.csv` için ikili NUL-byte kontrolü ve hücrelerde CSV formül enjeksiyonu temizliği eklendi.
* **[MEDIUM · A02] HTTP Güvenlik Başlıkları (`next.config.ts`):** `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin-allow-popups` ve üretim CSP'sine `upgrade-insecure-requests` eklendi.
* **[MEDIUM · A01/A10] Süper Admin API Sertleştirmesi (`src/app/api/admin/users/[userId]/route.ts`, `plan/route.ts`, `invoices/[invoiceId]/route.ts`):** Güvenli JSON ayrıştırma (`400` yanıtı) ve kullanıcı güncelleme uç noktasına rate limit eklendi.
* **[LOW · A02] Banka Bilgi Uç Noktası (`src/app/api/billing/bank-info/route.ts`):** `Cache-Control: no-store` ve IP bazlı rate limit eklendi.

### Güvenlik Testleri (Added)
* `tests/security-audit-remediation.test.ts`: Şifre sıfırlama fail-closed davranışı, tek kullanımlık token geçersiz kılma, RBAC `billing.manage` izolasyonu, Stripe HMAC/replay reddi ve rate-limit testleri eklendi (5/5 geçti; toplam 34/34 birim testi başarılı).
