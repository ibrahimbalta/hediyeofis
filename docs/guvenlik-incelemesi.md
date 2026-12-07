# Hediye Ofis — Güvenlik ve IDOR/BOLA İnceleme Listesi

Bu belge, tüm API uç noktalarının kimlik doğrulama, yetkilendirme ve çok kiracılı (multi-tenant) izolasyon kontrollerini özetler.

| Rota | Kimlik | Yetkilendirme / İzolasyon Kontrolü |
|---|---|---|
| `POST /api/auth/register` | Public | CSRF Origin + Rate limit (15/dk/IP) + Zod + bcrypt (12) + KVKK onay |
| `POST /api/auth/[...nextauth]` | Public | Login brute-force rate limit (10 / 15dk / e-posta) + `deletedAt` kontrolü |
| `GET/POST /api/companies` | Oturum | Yalnızca kullanıcının aktif üyelikleri; oluşturan `OWNER` |
| `PATCH /api/companies/[companyId]` | Oturum | `requireCompanyPermission(..., "company.manage")` + `branding` ENTERPRISE kontrolü |
| `GET/POST /api/companies/[companyId]/departments` | Oturum | `GET`: şirket üyeliği; `POST`: `departments.manage` + `departments` PRO kontrolü |
| `PATCH/DELETE /api/companies/[companyId]/departments/[departmentId]` | Oturum | `departments.manage` + `companyId` kapsamlı sorgu |
| `GET/PATCH /api/companies/[companyId]/members` | Oturum | `GET`: şirket üyeliği; `PATCH`: `members.manage` + `canChangeRoleOf` + son OWNER/ADMIN koruması |
| `GET/POST/DELETE /api/companies/[companyId]/invitations` | Oturum | `members.manage` + `canAssignRole` + `assertWithinMemberLimit` |
| `POST /api/companies/[companyId]/invitations/import` | Oturum | `members.manage` + `bulkImport` (STARTER+) + 2MB / 500 satır sınırı + üye limiti |
| `GET/POST /api/invitations/[token]` | `GET` public / `POST` oturum | E-posta eşleşmesi, tek kullanımlık token, süre kontrolü, `assertCanActivateMember` |
| `GET/POST /api/events` | Oturum | Şirket üyeliği; `POST`: `canManageEvent` + aktif etkinlik limiti + özellik limitleri |
| `GET/PATCH /api/events/[eventId]` | Oturum | `GET`: şirket üyeliği (asla eşleşme çiftlerini döndürmez, yalnızca toplu sayılar); `PATCH`: `requireEventManager` |
| `POST /api/events/[eventId]/participate` | Oturum | Şirket üyeliği + yalnızca `OPEN`/`DRAFT` etkinlikler |
| `GET/POST/DELETE /api/events/[eventId]/exclusions` | Oturum | `requireEventManager` + her iki kullanıcının aynı şirkette olması |
| `POST /api/events/[eventId]/draw` | Oturum | `canManageEvent` + in-process & atomik DB kilidi + değiştirilemezlik |
| `GET/PATCH /api/events/[eventId]/my-assignment` | Oturum | Şirket üyeliği + yalnızca `giverId === user.id` |
| `POST /api/events/[eventId]/received` | Oturum | Şirket üyeliği + yalnızca `receiverId === user.id` |
| `GET/PUT /api/events/[eventId]/wishlist` | Oturum | Şirket üyeliği + yalnızca `userId === user.id` |
| `GET /api/events/[eventId]/suggestions` | Oturum | Şirket üyeliği + yalnızca `giverId === user.id` + `suggestions` (PRO+) |
| `GET/POST /api/events/[eventId]/messages` | Oturum | Şirket üyeliği + `giver`/`receiver` eşleşme sahipliği; alıcı yanıtında verenin kimliği kesinlikle yoktur; `DRAWN` dışında 409; 5/dk + 30/gün limit |
| `GET/PUT /api/events/[eventId]/gift-card` | Oturum | Şirket üyeliği + yalnızca `giverId === user.id` |
| `GET /api/events/[eventId]/received-card` | Oturum | Şirket üyeliği + `receiverId === user.id` + teslim/tarih kilidi; veren kimliği yoktur |
| `GET/POST /api/events/[eventId]/community` | Oturum | Şirket üyeliği + `communityEnabled` + `community` (PRO+); `FEEDBACK` yalnızca `reports.view` |
| `PATCH /api/events/[eventId]/community/[postId]` | Oturum | `community.moderate` + `eventId` kapsamı |
| `GET /api/billing`, `POST /api/billing/checkout` | Oturum | `billing.manage`; yapılandırılmadıysa 503 ve fatura oluşturmaz |
| `POST /api/billing/callback/iyzico` | Callback | iyzico `retrieveResult` sunucu doğrulaması + idempotent |
| `GET /api/cron/*` | Bearer | `CRON_SECRET` timing-safe doğrulama |
| `POST /api/quick-draw`, `GET /api/quick-draw/reveal/[token]` | Public | IP rate limit + SHA-256 token hash + 30 gün TTL |
| `GET/PATCH/DELETE /api/profile`, `GET /api/profile/export` | Oturum | Yalnızca kendi hesabı; `DELETE` parola doğrulaması + aktif çekiliş/son yönetici kontrolü |
| `GET /api/admin/overview`, `PATCH /api/admin/companies/[companyId]/plan` | Oturum | Yalnızca `SYSTEM_ADMIN`; asla eşleşme veya anonim mesaj içermez |
