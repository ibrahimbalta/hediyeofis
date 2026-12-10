import { redirect } from "next/navigation";
import { InvoiceStatus, PlanTier, SubscriptionStatus } from "@prisma/client";
import { SuperAdminShell } from "@/components/admin/SuperAdminShell";
import {
  SuperAdminClient,
  type SuperAdminInitialData,
} from "@/components/admin/SuperAdminClient";
import { prisma } from "@/lib/prisma";
import { getBankSettings } from "@/lib/bank-settings";
import { getSessionUser, isSystemAdmin } from "@/lib/session";

export default async function SystemAdminPage() {
  const user = await getSessionUser();

  if (!user || !isSystemAdmin(user.role)) {
    redirect("/super-admin/giris");
  }

  const [
    totalUsers,
    suspendedUsers,
    superAdmins,
    totalCompanies,
    totalEvents,
    drawnEvents,
    paidRevenueAgg,
    companies,
    users,
    invoices,
    auditLogs,
    quoteAuditLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { deletedAt: { not: null } } }),
    prisma.user.count({ where: { role: "SYSTEM_ADMIN", deletedAt: null } }),
    prisma.company.count(),
    prisma.event.count(),
    prisma.event.count({ where: { status: { in: ["DRAWN", "COMPLETED"] } } }),
    prisma.invoice.aggregate({
      where: { status: InvoiceStatus.PAID },
      _sum: { amountKurus: true },
    }),
    prisma.company.findMany({
      include: {
        _count: { select: { memberships: true, events: true, invoices: true } },
        subscription: true,
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        jobTitle: true,
        deletedAt: true,
        createdAt: true,
        memberships: {
          where: { isActive: true },
          select: {
            role: true,
            company: { select: { id: true, name: true } },
          },
        },
        _count: { select: { memberships: true, createdEvents: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.invoice.findMany({
      include: {
        company: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.auditLog.findMany({
      include: {
        actor: { select: { name: true, email: true } },
        company: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.auditLog.findMany({
      where: { action: "BILLING_QUOTE_REQUEST" },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const planDistribution: Record<PlanTier, number> = {
    FREE: 0,
    STARTER: 0,
    PRO: 0,
    ENTERPRISE: 0,
  };
  let activePaidSubscriptions = 0;

  for (const c of companies) {
    const plan = c.subscription?.plan ?? PlanTier.FREE;
    const status = c.subscription?.status ?? SubscriptionStatus.NONE;
    planDistribution[plan] = (planDistribution[plan] ?? 0) + 1;
    if (
      plan !== PlanTier.FREE &&
      (status === SubscriptionStatus.ACTIVE || status === SubscriptionStatus.TRIALING)
    ) {
      activePaidSubscriptions += 1;
    }
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    "https://surprillo.com"
  ).replace(/\/$/, "");

  const bankInfo = await getBankSettings();

  const initial: SuperAdminInitialData = {
    currentUserId: user.id,
    bankInfo,
    integrations: {
      appUrl,
      stripe: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
      stripeWebhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim()),
      iyzico: Boolean(
        process.env.IYZICO_API_KEY?.trim() && process.env.IYZICO_SECRET_KEY?.trim()
      ),
      googleOAuth: Boolean(
        process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
      ),
      resend: Boolean(process.env.RESEND_API_KEY?.trim()),
      cron: Boolean(process.env.CRON_SECRET?.trim()),
    },
    stats: {
      totalUsers,
      activeUsers: totalUsers - suspendedUsers,
      suspendedUsers,
      superAdmins,
      totalCompanies,
      totalEvents,
      drawnEvents,
      activePaidSubscriptions,
      totalRevenueKurus: paidRevenueAgg._sum.amountKurus ?? 0,
      planDistribution,
    },
    companies: companies.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      industry: c.industry,
      createdAt: c.createdAt.toISOString(),
      _count: c._count,
      subscription: c.subscription
        ? {
            id: c.subscription.id,
            plan: c.subscription.plan,
            status: c.subscription.status,
            provider: c.subscription.provider,
            currentPeriodEnd: c.subscription.currentPeriodEnd
              ? c.subscription.currentPeriodEnd.toISOString()
              : null,
            updatedAt: c.subscription.updatedAt.toISOString(),
          }
        : null,
    })),
    users: users.map((u) => ({
      ...u,
      deletedAt: u.deletedAt ? u.deletedAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
    })),
    invoices: invoices.map((inv) => ({
      ...inv,
      periodStart: inv.periodStart.toISOString(),
      periodEnd: inv.periodEnd.toISOString(),
      createdAt: inv.createdAt.toISOString(),
      paidAt: inv.paidAt ? inv.paidAt.toISOString() : null,
    })),
    auditLogs: auditLogs.map((log) => ({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      ipAddress: log.ipAddress,
      createdAt: log.createdAt.toISOString(),
      actor: log.actor,
      company: log.company,
    })),
    quoteRequests: quoteAuditLogs.map((q) => {
      const m = (q.metadata ?? {}) as Record<string, unknown>;
      return {
        id: q.id,
        companyId: q.companyId,
        createdAt: q.createdAt.toISOString(),
        companyName: String(m.companyName ?? "—"),
        contactName: String(m.contactName ?? "—"),
        email: String(m.email ?? "—"),
        phone: String(m.phone ?? "—"),
        employeeCount: String(m.employeeCount ?? "—"),
        packageLabel: String(m.packageLabel ?? m.packageType ?? "—"),
        taxNumber: m.taxNumber ? String(m.taxNumber) : null,
        notes: m.notes ? String(m.notes) : null,
      };
    }),
  };

  return (
    <SuperAdminShell user={{ name: user.name, email: user.email }}>
      <SuperAdminClient initial={initial} />
    </SuperAdminShell>
  );
}
