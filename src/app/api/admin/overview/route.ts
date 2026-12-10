import { NextResponse } from "next/server";
import { InvoiceStatus, PlanTier, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getBankSettings } from "@/lib/bank-settings";
import {
  forbiddenResponse,
  getSessionUser,
  isSystemAdmin,
  unauthorizedResponse,
} from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();
  if (!isSystemAdmin(user.role)) {
    return forbiddenResponse("Bu panel yalnızca Hediye Ofis süper yöneticilerine açıktır.");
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
        _count: {
          select: { memberships: true, events: true, invoices: true },
        },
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

  for (const company of companies) {
    const plan = company.subscription?.plan ?? PlanTier.FREE;
    const status = company.subscription?.status ?? SubscriptionStatus.NONE;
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

  return NextResponse.json({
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
    companies,
    users,
    invoices,
    auditLogs,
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
  });
}
