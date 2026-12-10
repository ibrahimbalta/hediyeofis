/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Surprillo 50-Person Realistic Corporate Demo Seed (Idempotent)
 *
 * Usage (Local or Coolify Terminal):
 *   node prisma/seed-demo.cjs
 *
 * Creates/Resets ONLY the "novatech-demo" company and "@novatech.com.tr" users.
 * Never touches real companies or existing production users.
 */

const crypto = require("node:crypto");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const DEMO_SLUG = "novatech-demo";
const DEMO_DOMAIN = "novatech.com.tr";
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "Demo2026!";
// Pre-computed bcrypt hash for "Demo2026!" so script runs inside minimal standalone Docker images without bcryptjs
const DEFAULT_DEMO_HASH = "$2b$10$yXe2Qrr0gspT19DLRRFNNerflWISUKYmP1qRDEmU99q8GzRzsiFQa";

const DEPARTMENTS = [
  "Yazılım Mühendisliği",
  "Ürün & Tasarım",
  "Satış & İş Geliştirme",
  "Pazarlama & Büyüme",
  "İnsan Kaynakları & Kültür",
  "Finans & Operasyon",
];

// 50 realistic Turkish corporate employees across 6 departments
const EMPLOYEES = [
  // İnsan Kaynakları & Kültür (6) — #0 is Demo Owner/Admin
  { name: "Selin Arslan", email: "demo@novatech.com.tr", dept: "İnsan Kaynakları & Kültür", title: "İnsan Kaynakları Direktörü", role: "OWNER" },
  { name: "Deniz Korkmaz", email: "deniz.korkmaz@novatech.com.tr", dept: "İnsan Kaynakları & Kültür", title: "People & Culture Lideri", role: "HR_MANAGER" },
  { name: "Buse Çelik", email: "buse.celik@novatech.com.tr", dept: "İnsan Kaynakları & Kültür", title: "Yetenek Kazanım Uzmanı", role: "EMPLOYEE" },
  { name: "Ece Aydın", email: "ece.aydin@novatech.com.tr", dept: "İnsan Kaynakları & Kültür", title: "Çalışan Deneyimi Uzmanı", role: "EVENT_MANAGER" },
  { name: "Mert Özkan", email: "mert.ozkan@novatech.com.tr", dept: "İnsan Kaynakları & Kültür", title: "Eğitim & Gelişim Uzmanı", role: "EMPLOYEE" },
  { name: "Sude Şahin", email: "sude.sahin@novatech.com.tr", dept: "İnsan Kaynakları & Kültür", title: "İK İş Ortağı", role: "EMPLOYEE" },

  // Yazılım Mühendisliği (14) — #6 is Demo Employee account
  { name: "Elif Kaya", email: "elif.kaya@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Kıdemli Frontend Mühendisi", role: "EMPLOYEE" },
  { name: "Ahmet Yılmaz", email: "ahmet.yilmaz@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "CTO / Teknoloji Lideri", role: "ADMIN" },
  { name: "Kerem Demir", email: "kerem.demir@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Staff Backend Mühendisi", role: "DEPARTMENT_MANAGER" },
  { name: "Zeynep Aksoy", email: "zeynep.aksoy@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Full-Stack Geliştirici", role: "EMPLOYEE" },
  { name: "Burak Yıldız", email: "burak.yildiz@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "DevOps & Bulut Mimarı", role: "EMPLOYEE" },
  { name: "Cemre Koç", email: "cemre.koc@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Mobil Uygulama Geliştirici", role: "EMPLOYEE" },
  { name: "Emre Polat", email: "emre.polat@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Backend Mühendisi", role: "EMPLOYEE" },
  { name: "İrem Güneş", email: "irem.gunes@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "QA Otomasyon Lideri", role: "EMPLOYEE" },
  { name: "Oğuzhan Kurt", email: "oguzhan.kurt@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Veri Mühendisi", role: "EMPLOYEE" },
  { name: "Melis Erdoğan", email: "melis.erdogan@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Yapay Zekâ Mühendisi", role: "EMPLOYEE" },
  { name: "Caner Doğan", email: "caner.dogan@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Siber Güvenlik Uzmanı", role: "EMPLOYEE" },
  { name: "Dilara Yalçın", email: "dilara.yalcin@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Frontend Geliştirici", role: "EMPLOYEE" },
  { name: "Kaan Öztürk", email: "kaan.ozturk@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Sistem Mimarı", role: "EMPLOYEE" },
  { name: "Yağmur Acar", email: "yagmur.acar@novatech.com.tr", dept: "Yazılım Mühendisliği", title: "Yazılım Test Uzmanı", role: "EMPLOYEE" },

  // Ürün & Tasarım (8)
  { name: "Defne Karahan", email: "defne.karahan@novatech.com.tr", dept: "Ürün & Tasarım", title: "Ürün Direktörü (CPO)", role: "DEPARTMENT_MANAGER" },
  { name: "Arda Şimşek", email: "arda.simsek@novatech.com.tr", dept: "Ürün & Tasarım", title: "Kıdemli Ürün Tasarımcısı", role: "EMPLOYEE" },
  { name: "Nisa Bulut", email: "nisa.bulut@novatech.com.tr", dept: "Ürün & Tasarım", title: "UX Araştırmacısı", role: "EMPLOYEE" },
  { name: "Tuna Kaplan", email: "tuna.kaplan@novatech.com.tr", dept: "Ürün & Tasarım", title: "Ürün Yöneticisi", role: "EMPLOYEE" },
  { name: "Berfin Aslan", email: "berfin.aslan@novatech.com.tr", dept: "Ürün & Tasarım", title: "UI & Motion Tasarımcısı", role: "EMPLOYEE" },
  { name: "Umut Tekin", email: "umut.tekin@novatech.com.tr", dept: "Ürün & Tasarım", title: "Ürün Analisti", role: "EMPLOYEE" },
  { name: "Ceren Yavuz", email: "ceren.yavuz@novatech.com.tr", dept: "Ürün & Tasarım", title: "Marka Tasarımcısı", role: "EMPLOYEE" },
  { name: "Eren Çetin", email: "eren.cetin@novatech.com.tr", dept: "Ürün & Tasarım", title: "Design Systems Lideri", role: "EMPLOYEE" },

  // Satış & İş Geliştirme (9)
  { name: "Hakan Yücel", email: "hakan.yucel@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "Satış Direktörü", role: "DEPARTMENT_MANAGER" },
  { name: "Gamze Özdemir", email: "gamze.ozdemir@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "Kurumsal Satış Yöneticisi", role: "EMPLOYEE" },
  { name: "Sinan Kılıç", email: "sinan.kilic@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "İş Geliştirme Uzmanı", role: "EMPLOYEE" },
  { name: "Pelin Avcı", email: "pelin.avci@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "Müşteri Başarı Lideri", role: "EMPLOYEE" },
  { name: "Tolga Bayrak", email: "tolga.bayrak@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "Bölge Satış Yöneticisi", role: "EMPLOYEE" },
  { name: "Nazlı Keskin", email: "nazli.keskin@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "Müşteri Başarı Uzmanı", role: "EMPLOYEE" },
  { name: "Onur Taş", email: "onur.tas@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "Satış Mühendisi", role: "EMPLOYEE" },
  { name: "Merve Duran", email: "merve.duran@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "Stratejik Ortaklıklar", role: "EMPLOYEE" },
  { name: "Barış Uslu", email: "baris.uslu@novatech.com.tr", dept: "Satış & İş Geliştirme", title: "Kurumsal Hesap Yöneticisi", role: "EMPLOYEE" },

  // Pazarlama & Büyüme (7)
  { name: "Seda Tunç", email: "seda.tunc@novatech.com.tr", dept: "Pazarlama & Büyüme", title: "Pazarlama Direktörü (CMO)", role: "DEPARTMENT_MANAGER" },
  { name: "Alperen Bozkurt", email: "alperen.bozkurt@novatech.com.tr", dept: "Pazarlama & Büyüme", title: "Performans Pazarlama Lideri", role: "EMPLOYEE" },
  { name: "Gizem Toprak", email: "gizem.toprak@novatech.com.tr", dept: "Pazarlama & Büyüme", title: "İçerik & SEO Stratejisti", role: "EMPLOYEE" },
  { name: "Yusuf Karaca", email: "yusuf.karaca@novatech.com.tr", dept: "Pazarlama & Büyüme", title: "Growth Hacker", role: "EMPLOYEE" },
  { name: "İlayda Sezer", email: "ilayda.sezer@novatech.com.tr", dept: "Pazarlama & Büyüme", title: "Sosyal Medya Yöneticisi", role: "EMPLOYEE" },
  { name: "Furkan Erdem", email: "furkan.erdem@novatech.com.tr", dept: "Pazarlama & Büyüme", title: "Etkinlik & PR Uzmanı", role: "EMPLOYEE" },
  { name: "Aslıhan Işık", email: "aslihan.isik@novatech.com.tr", dept: "Pazarlama & Büyüme", title: "CRM & E-posta Pazarlama", role: "EMPLOYEE" },

  // Finans & Operasyon (6)
  { name: "Volkan Ünal", email: "volkan.unal@novatech.com.tr", dept: "Finans & Operasyon", title: "Finans Direktörü (CFO)", role: "DEPARTMENT_MANAGER" },
  { name: "Tuğba Şen", email: "tugba.sen@novatech.com.tr", dept: "Finans & Operasyon", title: "Finansal Kontrolör", role: "EMPLOYEE" },
  { name: "Serkan Güler", email: "serkan.guler@novatech.com.tr", dept: "Finans & Operasyon", title: "Satın Alma Yöneticisi", role: "EMPLOYEE" },
  { name: "Kübra Öz", email: "kubra.oz@novatech.com.tr", dept: "Finans & Operasyon", title: "Muhasebe Uzmanı", role: "EMPLOYEE" },
  { name: "Murat Akın", email: "murat.akin@novatech.com.tr", dept: "Finans & Operasyon", title: "Ofis & İdari İşler Lideri", role: "EMPLOYEE" },
  { name: "Hande Vural", email: "hande.vural@novatech.com.tr", dept: "Finans & Operasyon", title: "Hukuk & KVKK Danışmanı", role: "EMPLOYEE" },
];

const WISHLIST_PRESETS = [
  {
    hobbies: "Nitelikli kahve demleme, koşu, fotoğrafçılık",
    interests: "Bilim kurgu kitapları, minimalist masa aksesuarları, seyahat",
    colors: "Zümrüt yeşili, krem, antrasit",
    desired: "V60 kahve ekipmanı, kaliteli termos, tasarım defter",
    disliked: "Parfüm, şekerli atıştırmalıklar",
    note: "Ofiste ya da evden çalışırken kullanabileceğim sıcak bir hediye harika olur!",
  },
  {
    hobbies: "Yoga, seramik atölyesi, yemek yapmak",
    interests: "Bitki bakımı, aromaterapi, tasarım kupalar",
    colors: "Bordo, altın, bej",
    desired: "El yapımı seramik kupa, kokulu soya mumu, sukulent seti",
    disliked: "Kafeinli içecekler, plastik aksesuarlar",
    note: "Doğal ve el yapımı ürünleri çok seviyorum.",
  },
  {
    hobbies: "Satranç, plak koleksiyonu, bisiklet",
    interests: "Teknoloji gadget'ları, caz müzik, podcast",
    colors: "Lacivert, siyah, koyu kahve",
    desired: "Masaüstü kablosuz şarj standı, plak, kaliteli kahve çekirdeği",
    disliked: "Kıyafet (beden riski), süs eşyası",
    note: "Teknoloji veya müzikle ilgili her sürprize açığım!",
  },
  {
    hobbies: "Kamp, doğa yürüyüşü, kitap okuma",
    interests: "Outdoor ekipmanları, dünya mutfağı, bitki çayları",
    colors: "Haki yeşil, hardal sarısı, bordo",
    desired: "Çelik kamp bardağı, özel bitki çayı seti, sırt çantası düzenleyici",
    disliked: "Ağır parfümler, fıstık içeren gıdalar (alerji)",
    note: "Fıstık alerjim var, dikkat edilirse çok sevinirim.",
  },
  {
    hobbies: "Resim çizme, sinema, masa oyunları",
    interests: "İllüstrasyon, tasarım objeleri, kutu oyunları",
    colors: "Lila, sıcak krem, terracotta",
    desired: "Kutu oyunu, eskiz defteri, renkli masa lambası",
    disliked: "Siyah beyaz sade ofis malzemeleri",
    note: "Eğlenceli ve renkli bir sürpriz beni çok mutlu eder.",
  },
];

const REMOTE_ADDRESSES = [
  { recipient: "", address: "Caddebostan Mah. Bağdat Cad. No:248 D:7, Kadıköy", city: "İstanbul", phone: "0532 411 22 33" },
  { recipient: "", address: "Bostanlı Mah. Cemal Gürsel Cad. No:112 D:4, Karşıyaka", city: "İzmir", phone: "0533 612 45 78" },
  { recipient: "", address: "Çankaya Mah. Tunalı Hilmi Cad. No:84 D:9, Çankaya", city: "Ankara", phone: "0535 723 89 10" },
  { recipient: "", address: "Nilüfer Mah. Fatih Sultan Mehmet Blv. No:45 D:12", city: "Bursa", phone: "0542 334 56 78" },
];

function packNoteWithShipping(note, recipient, addr) {
  const payload = JSON.stringify({
    mode: "REMOTE",
    recipientName: recipient,
    address: addr.address,
    city: addr.city,
    phone: addr.phone,
  });
  return `${note}\n\n[[SURPRILLO_SHIPPING]]${payload}`;
}

async function main() {
  console.log("🚀 Surprillo 50 kişilik kurumsal demo verisi hazırlanıyor...");

  // 1. Clean previous demo company & demo users safely
  const existingCompany = await prisma.company.findUnique({ where: { slug: DEMO_SLUG } });
  if (existingCompany) {
    await prisma.company.delete({ where: { id: existingCompany.id } });
    console.log("🧹 Önceki novatech-demo şirketi temizlendi.");
  }
  await prisma.user.deleteMany({
    where: { email: { endsWith: `@${DEMO_DOMAIN}` } },
  });

  // 2. Password hash (zero-dependency for default Demo2026!)
  let passwordHash = DEFAULT_DEMO_HASH;
  if (DEMO_PASSWORD !== "Demo2026!") {
    const bcrypt = require("bcryptjs");
    passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  }
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;

  // 3. Create Company
  const company = await prisma.company.create({
    data: {
      name: "NovaTech Yazılım A.Ş.",
      slug: DEMO_SLUG,
      industry: "Yazılım & Teknoloji",
      description: "Hibrit çalışan 50 kişilik ürün ve teknoloji ekibi.",
      brandColor: "#7B1738",
      website: "https://novatech.com.tr",
    },
  });

  // 4. Create 6 Departments
  const deptMap = new Map();
  for (const deptName of DEPARTMENTS) {
    const dept = await prisma.department.create({
      data: { companyId: company.id, name: deptName },
    });
    deptMap.set(deptName, dept);
  }

  // 5. Create 50 Users & Memberships
  const createdUsers = [];
  for (let i = 0; i < EMPLOYEES.length; i++) {
    const emp = EMPLOYEES[i];
    const dept = deptMap.get(emp.dept);
    const user = await prisma.user.create({
      data: {
        name: emp.name,
        email: emp.email,
        passwordHash,
        role: "USER",
        department: emp.dept,
        jobTitle: emp.title,
        kvkkConsentAt: new Date(now.getTime() - (60 - (i % 30)) * dayMs),
      },
    });
    await prisma.membership.create({
      data: {
        userId: user.id,
        companyId: company.id,
        role: emp.role,
        departmentId: dept.id,
        isActive: true,
        joinedAt: new Date(now.getTime() - (55 - (i % 25)) * dayMs),
      },
    });
    createdUsers.push({ ...user, empRole: emp.role, deptId: dept.id });
  }

  const owner = createdUsers[0]; // demo@novatech.com.tr
  const demoEmp = createdUsers[6]; // elif.kaya@novatech.com.tr

  // 6. Active PRO Subscription + Paid Annual Invoice
  await prisma.subscription.create({
    data: {
      companyId: company.id,
      plan: "PRO",
      status: "ACTIVE",
      provider: "MANUAL",
      currentPeriodEnd: new Date(now.getTime() + 340 * dayMs),
    },
  });

  await prisma.invoice.create({
    data: {
      companyId: company.id,
      plan: "PRO",
      amountKurus: 1690000, // 16.900 TL/yıl
      currency: "TRY",
      status: "PAID",
      periodStart: new Date(now.getTime() - 25 * dayMs),
      periodEnd: new Date(now.getTime() + 340 * dayMs),
      providerRef: "EFT-NOVATECH-2026",
      paidAt: new Date(now.getTime() - 25 * dayMs),
    },
  });

  // 7. Pending Invitations (4)
  const pendingInvites = [
    { email: "yeni.tasarimci@novatech.com.tr", name: "Eylül Aydın", dept: "Ürün & Tasarım", role: "EMPLOYEE" },
    { email: "yeni.backend@novatech.com.tr", name: "Berkay Şen", dept: "Yazılım Mühendisliği", role: "EMPLOYEE" },
    { email: "stajyer.ik@novatech.com.tr", name: "İpek Özer", dept: "İnsan Kaynakları & Kültür", role: "EMPLOYEE" },
    { email: "satis.temsilci@novatech.com.tr", name: "Doruk Kaya", dept: "Satış & İş Geliştirme", role: "EMPLOYEE" },
  ];
  for (const inv of pendingInvites) {
    await prisma.invitation.create({
      data: {
        companyId: company.id,
        email: inv.email,
        name: inv.name,
        role: inv.role,
        departmentId: deptMap.get(inv.dept).id,
        token: crypto.randomBytes(24).toString("hex"),
        status: "PENDING",
        invitedById: owner.id,
        expiresAt: new Date(now.getTime() + 7 * dayMs),
      },
    });
  }

  // ---------------------------------------------------------------------------
  // EVENT 1: 2026 Yılbaşı Secret Santa (DRAWN — Full 50-person rich showcase)
  // ---------------------------------------------------------------------------
  const santaEvent = await prisma.event.create({
    data: {
      companyId: company.id,
      createdById: owner.id,
      title: "2026 Yılbaşı Secret Santa",
      description:
        "NovaTech geleneksel yılbaşı hediyeleşmesi! Gizli eşleşmen yalnızca sana özel altın mühürlü zarfta açılır. Uzaktan çalışan arkadaşlarımız kargo adreslerini tercihlerim ekranından ekleyebilir.",
      type: "SECRET_SANTA",
      scope: "COMPANY",
      matchingMode: "CROSS_DEPARTMENT",
      avoidRepeats: true,
      messagingEnabled: true,
      communityEnabled: true,
      recurrence: "YEARLY",
      joinDeadline: new Date(now.getTime() - 3 * dayMs),
      drawDate: new Date(now.getTime() - 1 * dayMs),
      eventDate: new Date(now.getTime() + 14 * dayMs),
      minBudget: 750,
      maxBudget: 1500,
      currency: "TRY",
      status: "DRAWN",
      drawLockedAt: new Date(now.getTime() - 1 * dayMs),
    },
  });

  // 50/50 participants joined
  await prisma.participant.createMany({
    data: createdUsers.map((u, idx) => ({
      eventId: santaEvent.id,
      userId: u.id,
      status: "JOINED",
      joinedAt: new Date(now.getTime() - (10 - (idx % 7)) * dayMs),
    })),
  });

  // 46/50 wishlists filled (including shipping address for every 4th remote employee)
  const wishlistRows = [];
  for (let i = 0; i < 46; i++) {
    const u = createdUsers[i];
    const preset = WISHLIST_PRESETS[i % WISHLIST_PRESETS.length];
    const isRemote = i % 4 === 1;
    const note = isRemote
      ? packNoteWithShipping(preset.note, u.name, REMOTE_ADDRESSES[i % REMOTE_ADDRESSES.length])
      : preset.note;
    wishlistRows.push({
      eventId: santaEvent.id,
      userId: u.id,
      hobbies: preset.hobbies,
      interests: preset.interests,
      favoriteColors: preset.colors,
      desiredGifts: preset.desired,
      dislikedGifts: preset.disliked,
      giftNote: note,
    });
  }
  await prisma.wishlist.createMany({ data: wishlistRows });

  // Cyclic cross-department-friendly permutation (guaranteed valid derangement, 0 self-matches)
  // Shift by 17 (coprime with 50) so everyone matches someone in a different department!
  const deliveryStages = ["PREPARING", "PURCHASED", "WRAPPED", "DELIVERED"];
  const createdAssignments = [];
  for (let i = 0; i < createdUsers.length; i++) {
    const giver = createdUsers[i];
    const receiver = createdUsers[(i + 17) % createdUsers.length];
    const isOwner = giver.id === owner.id;
    const isDemoEmp = giver.id === demoEmp.id;

    // Keep demo@novatech.com.tr envelope UNREVEALED so presenter can open it LIVE in demos!
    const revealedAt = isOwner ? null : i < 38 ? new Date(now.getTime() - 12 * 3600 * 1000) : null;
    const stage = isOwner
      ? "PREPARING"
      : isDemoEmp
        ? "PURCHASED"
        : deliveryStages[i % deliveryStages.length];

    const assignment = await prisma.assignment.create({
      data: {
        eventId: santaEvent.id,
        giverId: giver.id,
        receiverId: receiver.id,
        revealedAt,
        deliveryStatus: stage,
        giftDelivered: stage === "DELIVERED",
        giftDeliveredAt: stage === "DELIVERED" ? new Date(now.getTime() - 2 * 3600 * 1000) : null,
        deliveryUpdatedAt: revealedAt ? new Date(now.getTime() - 4 * 3600 * 1000) : null,
        giftNote: isDemoEmp
          ? "V60 pour-over kahve seti sipariş edildi, kargo yarın geliyor!"
          : null,
      },
    });
    createdAssignments.push(assignment);
  }

  // Anonymous messages + Gift card for demoEmp (elif.kaya@novatech.com.tr) and owner's incoming match
  const demoEmpAssignment = createdAssignments[6];
  await prisma.anonMessage.createMany({
    data: [
      {
        eventId: santaEvent.id,
        assignmentId: demoEmpAssignment.id,
        direction: "GIVER_TO_RECEIVER",
        body: "Merhaba! Kahve çekirdeğinde çekilmiş mi yoksa çekirdek olarak mı tercih edersin?",
        createdAt: new Date(now.getTime() - 8 * 3600 * 1000),
      },
      {
        eventId: santaEvent.id,
        assignmentId: demoEmpAssignment.id,
        direction: "RECEIVER_TO_GIVER",
        body: "Selam gizli kahraman! Filtre kahve için çekilmiş olursa süper olur, şimdiden çok teşekkürler!",
        createdAt: new Date(now.getTime() - 6 * 3600 * 1000),
      },
    ],
  });

  await prisma.giftCard.create({
    data: {
      assignmentId: demoEmpAssignment.id,
      template: "burgundy-gold",
      message: "Harika bir yıl geçirmeni dilerim! Yeni yılda bol keyifli kahve molaları seninle olsun.",
      signature: "Gizli Hediye Verenin",
      sharedWithReceiver: true,
    },
  });

  // Community Wall Posts (8 realistic posts)
  const communityPosts = [
    { userIdx: 1, type: "MEMORY", body: "Altın mühürlü zarf animasyonu harika olmuş! Ekipçe ofis ekranından geri sayımı izlemek çok eğlenceliydi." },
    { userIdx: 6, type: "THANK_YOU", body: "Anonim sohbetten kahve tercihimi soran gizli arkadaşıma şimdiden kocaman teşekkürler!" },
    { userIdx: 20, type: "MEMORY", body: "Farklı departman kuralı sayesinde hiç çalışmadığım bir ekip arkadaşıyla eşleştim, harika bir fikir." },
    { userIdx: 28, type: "FEEDBACK", body: "Hediye öneri asistanı tam bütçeye uygun fikirler çıkardı, 5 dakikada karar verdim." },
    { userIdx: 37, type: "MEMORY", body: "İzmir'den uzaktan katılıyorum, kargo adresimi güvenle paylaşabilmek büyük kolaylık oldu." },
    { userIdx: 44, type: "THANK_YOU", body: "Bu yıl Excel karmaşası olmadan, sıfır stresle yılbaşı çekilişi yaptık. İK ekibinin eline sağlık!" },
  ];
  for (let i = 0; i < communityPosts.length; i++) {
    const p = communityPosts[i];
    await prisma.communityPost.create({
      data: {
        companyId: company.id,
        eventId: santaEvent.id,
        authorId: createdUsers[p.userIdx].id,
        type: p.type,
        body: p.body,
        rating: 5,
        isAnonymous: i === 2,
        status: "VISIBLE",
        createdAt: new Date(now.getTime() - (communityPosts.length - i) * 3 * 3600 * 1000),
      },
    });
  }

  // ---------------------------------------------------------------------------
  // EVENT 2: Aralık Doğum Günü Sürprizi (OPEN — Ready for LIVE Draw / TV Mode)
  // ---------------------------------------------------------------------------
  const openEvent = await prisma.event.create({
    data: {
      companyId: company.id,
      createdById: owner.id,
      title: "Aralık Ekip Sürprizi & Doğum Günleri",
      description:
        "Aralık ayında doğan arkadaşlarımız ve tüm ekip için yıl sonu moral sürprizi! Çekilişi canlı Ofis TV modunda hep birlikte başlatacağız.",
      type: "BIRTHDAY",
      scope: "COMPANY",
      matchingMode: "ANY",
      avoidRepeats: true,
      messagingEnabled: true,
      communityEnabled: true,
      recurrence: "MONTHLY",
      joinDeadline: new Date(now.getTime() + 4 * dayMs),
      drawDate: new Date(now.getTime() + 5 * dayMs),
      eventDate: new Date(now.getTime() + 18 * dayMs),
      minBudget: 400,
      maxBudget: 800,
      currency: "TRY",
      status: "OPEN",
    },
  });

  await prisma.participant.createMany({
    data: createdUsers.slice(0, 42).map((u, idx) => ({
      eventId: openEvent.id,
      userId: u.id,
      status: idx < 40 ? "JOINED" : "DECLINED",
    })),
  });

  await prisma.wishlist.createMany({
    data: createdUsers.slice(0, 32).map((u, i) => {
      const preset = WISHLIST_PRESETS[(i + 2) % WISHLIST_PRESETS.length];
      return {
        eventId: openEvent.id,
        userId: u.id,
        hobbies: preset.hobbies,
        interests: preset.interests,
        favoriteColors: preset.colors,
        desiredGifts: preset.desired,
        dislikedGifts: preset.disliked,
        giftNote: preset.note,
      };
    }),
  });

  // 2 sample exclusion rules on the OPEN event
  await prisma.exclusion.createMany({
    data: [
      {
        eventId: openEvent.id,
        giverId: createdUsers[0].id,
        excludedReceiverId: createdUsers[7].id,
        reason: "Yönetici / Direktör eşleşmesin",
      },
      {
        eventId: openEvent.id,
        giverId: createdUsers[6].id,
        excludedReceiverId: createdUsers[8].id,
        reason: "Geçen yıl eşleşmişlerdi",
      },
    ],
  });

  // ---------------------------------------------------------------------------
  // EVENT 3: Q3 Takdir & Teşekkür Günü (COMPLETED — For History & Analytics)
  // ---------------------------------------------------------------------------
  const pastEvent = await prisma.event.create({
    data: {
      companyId: company.id,
      createdById: owner.id,
      title: "Q3 Takdir & Teşekkür Günü",
      description: "3. çeyrek hedeflerimizi kutlamak için ekip içi küçük teşekkür hediyeleri.",
      type: "APPRECIATION",
      scope: "COMPANY",
      matchingMode: "CROSS_DEPARTMENT",
      avoidRepeats: true,
      messagingEnabled: true,
      communityEnabled: true,
      recurrence: "NONE",
      joinDeadline: new Date(now.getTime() - 55 * dayMs),
      drawDate: new Date(now.getTime() - 52 * dayMs),
      eventDate: new Date(now.getTime() - 40 * dayMs),
      minBudget: 350,
      maxBudget: 700,
      currency: "TRY",
      status: "COMPLETED",
      drawLockedAt: new Date(now.getTime() - 52 * dayMs),
    },
  });

  await prisma.participant.createMany({
    data: createdUsers.slice(0, 44).map((u) => ({
      eventId: pastEvent.id,
      userId: u.id,
      status: "JOINED",
      joinedAt: new Date(now.getTime() - 58 * dayMs),
    })),
  });

  await prisma.wishlist.createMany({
    data: createdUsers.slice(0, 39).map((u, i) => {
      const preset = WISHLIST_PRESETS[(i + 1) % WISHLIST_PRESETS.length];
      return {
        eventId: pastEvent.id,
        userId: u.id,
        hobbies: preset.hobbies,
        interests: preset.interests,
        favoriteColors: preset.colors,
        desiredGifts: preset.desired,
        dislikedGifts: preset.disliked,
        giftNote: preset.note,
      };
    }),
  });

  // 8. Notifications for Demo Owner & Demo Employee
  await prisma.notification.createMany({
    data: [
      {
        userId: owner.id,
        companyId: company.id,
        eventId: santaEvent.id,
        type: "DRAW_COMPLETED",
        title: "Gizemli Zarfın Hazır!",
        message: "2026 Yılbaşı Secret Santa çekilişi tamamlandı. Altın mühürlü zarfını hemen aç!",
        link: `/etkinlikler/${santaEvent.id}/zarf`,
        isRead: false,
      },
      {
        userId: owner.id,
        companyId: company.id,
        eventId: openEvent.id,
        type: "NEW_EVENT",
        title: "40 çalışan Aralık Sürprizine katıldı",
        message: "Aralık Ekip Sürprizi etkinliğinde katılım %80'e ulaştı. Çekilişi dilediğin zaman başlatabilirsin.",
        link: `/etkinlikler/${openEvent.id}`,
        isRead: false,
      },
      {
        userId: demoEmp.id,
        companyId: company.id,
        eventId: santaEvent.id,
        type: "NEW_MESSAGE",
        title: "Yeni anonim yanıt geldi",
        message: "Hediye alacağın çalışma arkadaşın anonim soruna yanıt verdi.",
        link: `/etkinlikler/${santaEvent.id}/mesajlar`,
        isRead: false,
      },
    ],
  });

  // 9. Recent Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        companyId: company.id,
        actorId: owner.id,
        action: "COMPANY_CREATED",
        entityType: "Company",
        entityId: company.id,
        createdAt: new Date(now.getTime() - 60 * dayMs),
      },
      {
        companyId: company.id,
        actorId: owner.id,
        action: "EVENT_CREATED",
        entityType: "Event",
        entityId: santaEvent.id,
        createdAt: new Date(now.getTime() - 12 * dayMs),
      },
      {
        companyId: company.id,
        actorId: owner.id,
        action: "EVENT_DRAW_COMPLETED",
        entityType: "Event",
        entityId: santaEvent.id,
        createdAt: new Date(now.getTime() - 1 * dayMs),
      },
      {
        companyId: company.id,
        actorId: demoEmp.id,
        action: "ENVELOPE_OPENED",
        entityType: "Event",
        entityId: santaEvent.id,
        createdAt: new Date(now.getTime() - 12 * 3600 * 1000),
      },
      {
        companyId: company.id,
        actorId: createdUsers[1].id,
        action: "WISHLIST_SAVED",
        entityType: "Event",
        entityId: openEvent.id,
        createdAt: new Date(now.getTime() - 2 * 3600 * 1000),
      },
    ],
  });

  console.log("\n✅ 50 Kişilik Kurumsal Demo Şirketi Başarıyla Oluşturuldu!");
  console.log("────────────────────────────────────────────────────────");
  console.log("🏢 Şirket       : NovaTech Yazılım A.Ş. (PRO Aktif · 6 Departman · 50 Çalışan)");
  console.log("👤 Yönetici/İK  : demo@novatech.com.tr       | Şifre:", DEMO_PASSWORD);
  console.log("👤 Çalışan Demo : elif.kaya@novatech.com.tr  | Şifre:", DEMO_PASSWORD);
  console.log("🎄 Etkinlik 1   : 2026 Yılbaşı Secret Santa (DRAWN · 50 eşleşme · demo zarfı açılmaya hazır!)");
  console.log("🎂 Etkinlik 2   : Aralık Ekip Sürprizi (OPEN · 40 katılımcı · canlı çekiliş & TV modu için hazır!)");
  console.log("🏆 Etkinlik 3   : Q3 Takdir & Teşekkür Günü (COMPLETED · analitik & geçmiş için dolu!)");
  console.log("────────────────────────────────────────────────────────\n");
}

main()
  .catch((err) => {
    console.error("❌ Demo seed hatası:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
