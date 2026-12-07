import {
  GlobalRole,
  InvoiceStatus,
  MembershipRole,
  PlanTier,
  SubscriptionStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const demoEmail = "demo@hediyeofis.com";
  const demoPassword = process.env.DEMO_PASSWORD || "Demo2026!";
  const superAdminEmail = "admin@hediyeofis.com";
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || "Admin2026!";
  const passwordHash = await bcrypt.hash(demoPassword, 10);
  const superAdminHash = await bcrypt.hash(superAdminPassword, 10);
  const now = new Date();
  const oneYearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  // 0. Dedicated Platform Super Admin (completely separate from demo company)
  await prisma.user.upsert({
    where: { email: superAdminEmail },
    create: {
      name: "Hediye Ofis Süper Admin",
      email: superAdminEmail,
      passwordHash: superAdminHash,
      role: GlobalRole.SYSTEM_ADMIN,
      jobTitle: "Platform Yöneticisi",
      kvkkConsentAt: now,
    },
    update: {
      passwordHash: superAdminHash,
      role: GlobalRole.SYSTEM_ADMIN,
      deletedAt: null,
    },
  });

  // 1. Demo Enterprise Customer Owner (Regular GlobalRole.USER — NO Super Admin)
  const demoAdmin = await prisma.user.upsert({
    where: { email: demoEmail },
    create: {
      name: "İbrahim Demo (Kurumsal Yönetici)",
      email: demoEmail,
      passwordHash,
      role: GlobalRole.USER,
      department: "Yönetim",
      jobTitle: "İnsan Kaynakları Direktörü",
      kvkkConsentAt: now,
    },
    update: {
      passwordHash,
      role: GlobalRole.USER,
      deletedAt: null,
    },
  });

  // 2. Demo Enterprise Company
  const company = await prisma.company.upsert({
    where: { slug: "anadolu-teknoloji-demo" },
    create: {
      name: "Anadolu Teknoloji A.Ş.",
      slug: "anadolu-teknoloji-demo",
      industry: "Yazılım ve Teknoloji",
      brandColor: "#6B1D2F",
    },
    update: {
      name: "Anadolu Teknoloji A.Ş.",
    },
  });

  // 3. Enterprise Active Subscription (1 Year)
  await prisma.subscription.upsert({
    where: { companyId: company.id },
    create: {
      companyId: company.id,
      plan: PlanTier.ENTERPRISE,
      status: SubscriptionStatus.ACTIVE,
      provider: "MANUAL",
      currentPeriodEnd: oneYearLater,
    },
    update: {
      plan: PlanTier.ENTERPRISE,
      status: SubscriptionStatus.ACTIVE,
      provider: "MANUAL",
      currentPeriodEnd: oneYearLater,
    },
  });

  // 4. Sample Paid Enterprise Invoice (idempotent by providerRef)
  const existingInvoice = await prisma.invoice.findFirst({
    where: { companyId: company.id, providerRef: "DEMO-ENTERPRISE-2026" },
  });
  if (!existingInvoice) {
    await prisma.invoice.create({
      data: {
        companyId: company.id,
        plan: PlanTier.ENTERPRISE,
        amountKurus: 4990000, // 49.900 TL yıllık kurumsal demo faturası
        currency: "TRY",
        status: InvoiceStatus.PAID,
        periodStart: now,
        periodEnd: oneYearLater,
        providerRef: "DEMO-ENTERPRISE-2026",
        paidAt: now,
      },
    });
  }

  // 5. Departments
  const deptNames = ["Yönetim", "Yazılım", "İnsan Kaynakları", "Pazarlama", "Satış"];
  const deptMap = new Map<string, string>();
  for (const name of deptNames) {
    const dept = await prisma.department.upsert({
      where: { companyId_name: { companyId: company.id, name } },
      create: { companyId: company.id, name },
      update: {},
    });
    deptMap.set(name, dept.id);
  }

  // 6. Owner Membership for Demo Admin
  await prisma.membership.upsert({
    where: {
      userId_companyId: { userId: demoAdmin.id, companyId: company.id },
    },
    create: {
      userId: demoAdmin.id,
      companyId: company.id,
      role: MembershipRole.OWNER,
      departmentId: deptMap.get("Yönetim") ?? null,
      isActive: true,
    },
    update: {
      role: MembershipRole.OWNER,
      departmentId: deptMap.get("Yönetim") ?? null,
      isActive: true,
    },
  });

  // 7. Demo Team Members (for instant event & draw testing)
  const demoEmployees = [
    {
      name: "Ayşe Kaya",
      email: "ayse.demo@hediyeofis.com",
      department: "İnsan Kaynakları",
      jobTitle: "İK Uzmanı",
      role: MembershipRole.HR_MANAGER,
    },
    {
      name: "Mehmet Demir",
      email: "mehmet.demo@hediyeofis.com",
      department: "Yazılım",
      jobTitle: "Kıdemli Yazılım Mühendisi",
      role: MembershipRole.EMPLOYEE,
    },
    {
      name: "Zeynep Yılmaz",
      email: "zeynep.demo@hediyeofis.com",
      department: "Pazarlama",
      jobTitle: "Marka Yöneticisi",
      role: MembershipRole.EVENT_MANAGER,
    },
    {
      name: "Can Arslan",
      email: "can.demo@hediyeofis.com",
      department: "Satış",
      jobTitle: "Kurumsal Satış Temsilcisi",
      role: MembershipRole.EMPLOYEE,
    },
    {
      name: "Elif Şahin",
      email: "elif.demo@hediyeofis.com",
      department: "Yazılım",
      jobTitle: "Ürün Tasarımcısı",
      role: MembershipRole.EMPLOYEE,
    },
  ];

  for (const emp of demoEmployees) {
    const u = await prisma.user.upsert({
      where: { email: emp.email },
      create: {
        name: emp.name,
        email: emp.email,
        passwordHash,
        role: GlobalRole.USER,
        department: emp.department,
        jobTitle: emp.jobTitle,
        kvkkConsentAt: now,
      },
      update: {
        passwordHash,
        deletedAt: null,
      },
    });

    await prisma.membership.upsert({
      where: { userId_companyId: { userId: u.id, companyId: company.id } },
      create: {
        userId: u.id,
        companyId: company.id,
        role: emp.role,
        departmentId: deptMap.get(emp.department) ?? null,
        isActive: true,
      },
      update: {
        role: emp.role,
        departmentId: deptMap.get(emp.department) ?? null,
        isActive: true,
      },
    });
  }

  console.log("✅ Kurumsal (ENTERPRISE) demo hesabı ve ayrı Süper Admin hesabı hazır!");
  console.log(`   [Kurumsal Demo]  ${demoEmail} / ${demoPassword} (OWNER · ENTERPRISE)`);
  console.log(`   [Süper Admin]    ${superAdminEmail} / ${superAdminPassword} (/super-admin/giris)`);
}

main()
  .catch((err) => {
    console.error("Demo seed hatası:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
