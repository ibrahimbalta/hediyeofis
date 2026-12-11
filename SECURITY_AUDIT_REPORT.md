# SURPRILLO — Kapsamlı Uygulama Güvenliği Denetim Raporu (`SECURITY_AUDIT_REPORT.md`)

**Denetim Tarihi:** 2026-12-11  
**Kapsam:** Tam kaynak kodu, API uç noktaları, veritabanı/Prisma katmanı, kimlik doğrulama & RBAC, ödeme webhook'ları, dosya yükleme, güvenlik başlıkları ve üretim bağımlılıkları.  
**Hedef Ortam:** Next.js 16.5.0 (App Router / Turbopack), React 19.3.1, TypeScript 5, PostgreSQL + Prisma ORM, Docker + Coolify.

---

## 1. Proje Mimarisi ve Teknoloji Envanteri

| Katman | Teknoloji / Yapı |
| :--- | :--- |
| **Framework & Runtime** | Next.js `16.5.0`, React `19.3.1`, Node 22 Alpine Docker standalone |
| **Veritabanı & ORM** | PostgreSQL + Prisma `6.19.3` (tam parametreli sorgular, çok kiracılı / multi-tenant şema) |
| **Kimlik Doğrulama** | Auth.js (`next-auth` v5 beta) — JWT oturum stratejisi (7 gün), `bcryptjs` (12 round), Google OAuth & Microsoft 365 (Entra ID) SSO |
| **Yetkilendirme (RBAC)** | 5 kurumsal rol (`OWNER`, `ADMIN`, `HR_MANAGER`, `EVENT_MANAGER`, `DEPARTMENT_MANAGER`, `EMPLOYEE`) + `SYSTEM_ADMIN` |
| **Ödeme & Webhook** | Stripe Checkout (HMAC-SHA256 + 5 dk timestamp toleransı), iyzico Checkout Form (token retrieve API), Havale/EFT + Proforma |
| **Entegrasyonlar** | Resend e-posta, Web Push (VAPID), Slack Incoming Webhooks, Microsoft Teams Webhooks / Workflows |
| **Üretim Bağımlılıkları** | 149 üretim paketi — `npm audit --omit=dev`: **0 zafiyet** (Critical: 0, High: 0, Moderate: 0, Low: 0) |

---

## 2. Denetlenen Güvenlik Alanları (OWASP Top 10)

* **A01 – Broken Access Control:** Tüm şirket, etkinlik, fatura, davet ve Süper Admin API uç noktaları sunucu tarafı oturum (`getSessionUser`), üyelik (`verifyCompanyMembership`) ve izin (`requireCompanyPermission`, `isSystemAdmin`) açısından incelendi.
* **A02 – Security Misconfiguration:** `next.config.ts` HTTP güvenlik başlıkları, CSP, HSTS, `X-Robots-Tag`, hata yanıtları ve `Cache-Control` politikaları denetlendi.
* **A03 – Software Supply Chain Failures:** `npm audit --omit=dev` çalıştırıldı (0 açık).
* **A04 – Cryptographic Failures:** Parola hash (`bcrypt` 12 round), şifre sıfırlama HMAC token üretimi, zamanlama saldırısına dayanıklı karşılaştırmalar (`timingSafeEqual`) ve sır yönetimi incelendi.
* **A05 – Injection:** `src/` genelinde `$queryRaw`, `$executeRaw`, `eval`, `new Function`, `child_process`, `dangerouslySetInnerHTML` ve e-posta HTML şablonları tarandı. Yalnızca `health` uç noktasında parametresiz `SELECT 1` ve 3 sayfada `<` kaçışlı JSON-LD bulundu; XSS/SQLi açığı tespit edilmedi.
* **A06 – Insecure Design:** Rate limiting, CSRF Origin kontrolü, dosya yükleme (Excel/CSV) ve eşzamanlı işlem (race condition) korumaları incelendi.
* **A07 – Authentication Failures:** Giriş rate-limit (10 deneme / 15 dk), e-posta sayımı (enumeration) önleme, tek kullanımlık şifre sıfırlama tokenları doğrulandı.
* **A08 – Software or Data Integrity Failures:** Stripe ve iyzico ödeme geri bildirimleri atomik idempotency ve kiracı eşleşmesi açısından incelendi.
* **A09 – Security Logging & Alerting:** `AuditLog` kayıtları (giriş başarısızlıkları, admin işlemleri, çekiliş, abonelik, webhook ayarları) doğrulandı.
* **A10 – Mishandling of Exceptional Conditions:** Hatalı JSON gövdelerinde `500` fırlatan admin uç noktaları ve fail-open sır kullanımı tespit edilip kapatıldı.

---

## 3. Tespit Edilen Güvenlik Bulguları ve Uygulanan Düzeltmeler

### FINDING-01 · Şifre Sıfırlama Tokenlarında Sabit (Hardcoded) Fallback Sırrı
* **Risk Seviyesi:** `HIGH` (OWASP A04 / A10)
* **Etkilenen Dosya & Fonksiyon:** `src/lib/password-reset.ts` → `getSigningSecret()`
* **Teknik Açıklama:** `AUTH_SECRET` ve `NEXTAUTH_SECRET` tanımlı değilse fonksiyon sabit `"surprillo-dev-secret-change-in-production"` metnine düşüyordu.
* **Gerçekçi Etki Senaryosu:** Üretim ortamında ortam değişkeni eksik bırakılırsa (fail-open), sabit sır bilindiği için şifre sıfırlama tokenları taklit edilebilirdi.
* **Uygulanan Düzeltme:** `NODE_ENV === "production"` ortamında `AUTH_SECRET`/`NEXTAUTH_SECRET` yoksa hata fırlatarak **fail-closed** davranacak şekilde güncellendi.
* **Test Sonucu:** `tests/security-audit-remediation.test.ts` → **GEÇTİ**.

### FINDING-02 · Normal Çalışanların Şirket Adına Yetkisiz Bekleyen Fatura Oluşturabilmesi
* **Risk Seviyesi:** `HIGH` (OWASP A01 – Broken Access Control)
* **Etkilenen Dosya & Endpoint:** `src/app/api/billing/quote-request/route.ts` → `POST /api/billing/quote-request`
* **Teknik Açıklama:** Oturum açmış herhangi bir `EMPLOYEE` (yetkisiz çalışan) teklif formu gönderdiğinde `billing.manage` yetkisi kontrol edilmeden şirketin veritabanına `PENDING` fatura kaydı yazılıyordu.
* **Gerçekçi Etki Senaryosu:** Kötü niyetli veya hatalı bir çalışan, şirketinin fatura geçmişini sahte/yetkisiz bekleyen faturalarla kirletebilirdi.
* **Uygulanan Düzeltme:** Fatura oluşturma bloğu `hasPermission(membership.role, "billing.manage")` kontrolüne bağlandı.
* **Test Sonucu:** `tests/security-audit-remediation.test.ts` → **GEÇTİ**.

### FINDING-03 · Stripe & iyzico Ödeme Webhook'larında Eşzamanlılık (TOCTOU) ve Kiracı Doğrulama Eksikliği
* **Risk Seviyesi:** `MEDIUM` (OWASP A08 / A06)
* **Etkilenen Dosyalar:** `src/app/api/billing/webhook/stripe/route.ts`, `src/app/api/billing/callback/iyzico/route.ts`
* **Teknik Açıklama:** Fatura `PAID` kontrolü `$transaction` dışında yapılıyordu; eşzamanlı tekrar denemelerde çift bildirim/audit kaydı oluşabiliyordu. Stripe tarafında `metadata.companyId` fatura şirketiyle çapraz doğrulanmıyordu.
* **Uygulanan Düzeltme:** Her iki uç noktada `$transaction` içinde atomik `tx.invoice.updateMany({ where: { id, status: { not: PAID } } })` kilidi eklendi; Stripe metadata `companyId` eşleşmesi zorunlu kılındı.
* **Test Sonucu:** `tests/security-audit-remediation.test.ts` + üretim derlemesi → **GEÇTİ**.

### FINDING-04 · Excel/CSV Toplu Yüklemede Magic-Byte Doğrulaması ve Formül Enjeksiyonu Eksikliği
* **Risk Seviyesi:** `MEDIUM` (OWASP A05 / A06)
* **Etkilenen Dosya & Endpoint:** `src/app/api/companies/[companyId]/invitations/import/route.ts` → `POST /api/companies/[companyId]/invitations/import`
* **Teknik Açıklama:** `.xlsx` yalnızca dosya uzantısıyla kontrol ediliyordu; içe aktarılan ad ve departman alanlarında CSV/Excel formül enjeksiyonu karakterleri (`=`, `+`, `-`, `@`) temizlenmiyordu.
* **Uygulanan Düzeltme:** `.xlsx` için ZIP/OOXML magic-byte (`50 4B 03 04`) doğrulaması, `.csv` için NUL-byte (ikili dosya) reddi ve `sanitizeImportedCell()` ile formül öneki temizliği eklendi.
* **Test Sonucu:** Üretim derlemesi ve tip kontrolü → **GEÇTİ**.

### FINDING-05 · HTTP Güvenlik Başlıkları & Üretim CSP Sertleştirmesi
* **Risk Seviyesi:** `MEDIUM` (OWASP A02)
* **Etkilenen Dosya:** `next.config.ts` → `headers()`
* **Uygulanan Düzeltme:** `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin-allow-popups` ve üretim CSP'sine `upgrade-insecure-requests` eklendi.
* **Test Sonucu:** `npm run build` → **GEÇTİ**.

### FINDING-06 · Süper Admin Uç Noktalarında Hatalı JSON ve Rate-Limit Sertleştirmesi
* **Risk Seviyesi:** `MEDIUM` (OWASP A01 / A10)
* **Etkilenen Dosyalar:** `src/app/api/admin/users/[userId]/route.ts`, `src/app/api/admin/companies/[companyId]/plan/route.ts`, `src/app/api/admin/invoices/[invoiceId]/route.ts`
* **Uygulanan Düzeltme:** Tümünde `request.json().catch(() => null)` ile güvenli 400 yanıtı sağlandı; kullanıcı rol/parola güncelleme uç noktasına yönetici bazlı rate limit (`30/dk`) eklendi.
* **Test Sonucu:** `tests/security-audit-remediation.test.ts` + `npm run build` → **GEÇTİ**.

### FINDING-07 · Banka / IBAN Uç Noktasında `Cache-Control` ve Rate Limit Eksikliği
* **Risk Seviyesi:** `LOW` (OWASP A02)
* **Etkilenen Dosya:** `src/app/api/billing/bank-info/route.ts`
* **Uygulanan Düzeltme:** `Cache-Control: no-store` başlığı ve IP bazlı rate limit (`30/dk`) eklendi.
* **Test Sonucu:** `npm run build` → **GEÇTİ**.

---

## 4. Gizli Anahtarlar & Konfigürasyon Kontrolü

* `.env`, `.env.local`, `.env.production` dosyaları Git geçmişinde/izlemesinde **yer almıyor** (`git ls-files` sonucu boş).
* `src/` içerisinde `sk_live_`, `sk_test_`, `whsec_`, `re_`, `GOCSPX-` vb. hardcode API anahtarı **bulunmadı**.
* `.env.example` gerçek sır içermiyor.

---

## 5. Test Sonuçları

| Test / Doğrulama | Sonuç |
| :--- | :--- |
| `npm audit --omit=dev` | **0 zafiyet** (149 üretim bağımlılığı) |
| `tests/security-audit-remediation.test.ts` | **5 / 5 geçti** |
| `tests/security-hardening.test.ts` | **15 / 15 geçti** |
| `tests/webhooks.test.ts` | **4 / 4 geçti** |
| `tests/smart-matching-rbac.test.ts` | **8 / 8 geçti** |
| `tests/phase3.test.ts` | **2 / 2 geçti** |
| `npm run build` (Next.js 16 + TypeScript) | **Başarılı** (53 / 53 sayfa & API rotası) |

*(Not: Yerel PostgreSQL test sunucusu `localhost:51214` kapalı olduğu için veritabanı entegrasyon testleri `tests/draw.test.ts` ve `tests/api/platform.test.ts` bu çalıştırmada yürütülmedi; staging/CI ortamında canlı DB ile çalıştırılmalıdır.)*

---

## 6. Kalan Riskler & Production Öncesi Kontrol Listesi

1. **Dağıtık Rate Limiting (INFO / Ölçeklenme):** Mevcut rate limiter bellek içi (`Map`) çalışır — tek container Coolify dağıtımında etkilidir; çoklu replika/yatay ölçeklenmeye geçildiğinde Redis (Upstash/Valkey) tabanlı rate limiting'e geçilmelidir.
2. **Coolify Ortam Değişkenleri:** `AUTH_SECRET` (≥32 karakter rastgele), `CRON_SECRET`, `NEXT_PUBLIC_APP_URL=https://surprillo.com` ve `SUPER_ADMIN_EMAILS` değişkenlerinin üretimde güçlü değerlerle tanımlı olduğundan emin olun.
3. **Veritabanı Yedekleme:** Coolify/PostgreSQL tarafında günlük otomatik şifreli yedekleme (backup) açık tutulmalıdır.
4. **Süper Admin Hesabı:** Üretim Süper Admin hesabı için benzersiz, yüksek entropili parola kullanın; mümkünse yalnızca Google/Microsoft 365 SSO ile erişim sağlayın.
