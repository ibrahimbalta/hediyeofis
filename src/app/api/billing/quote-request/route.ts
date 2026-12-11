import { NextRequest, NextResponse } from "next/server";
import { GlobalRole, InvoiceStatus, NotificationType, PlanTier } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendBrandedEmail } from "@/lib/email";
import { getPrimaryMembership, getSessionUser } from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { PLANS, SINGLE_EVENT_PASS_KURUS } from "@/modules/billing/plans";
import { hasPermission } from "@/modules/rbac/permissions";

const quoteSchema = z.object({
  companyName: z.string().trim().min(2, "Şirket adı en az 2 karakter olmalıdır.").max(120),
  contactName: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalıdır.").max(100),
  email: z.string().trim().email("Geçerli bir iş e-postası girin.").max(120),
  phone: z.string().trim().min(7, "Geçerli bir telefon numarası girin.").max(30),
  employeeCount: z.string().trim().min(1).max(40),
  packageType: z.enum([
    "SINGLE_EVENT",
    "STARTER_MONTHLY",
    "STARTER_ANNUAL",
    "PRO_MONTHLY",
    "PRO_ANNUAL",
    "ENTERPRISE",
  ]),
  paymentMethod: z.enum(["EFT_INVOICE", "CREDIT_CARD"]).default("EFT_INVOICE"),
  taxNumber: z.string().trim().max(40).optional().default(""),
  notes: z.string().trim().max(600).optional().default(""),
});

const PACKAGE_LABELS: Record<z.infer<typeof quoteSchema>["packageType"], { label: string; amountKurus: number | null; planTier: PlanTier }> = {
  SINGLE_EVENT: {
    label: "Tek Etkinlik / Yılbaşı Paketi (200 çalışana kadar, tek seferlik)",
    amountKurus: SINGLE_EVENT_PASS_KURUS,
    planTier: "PRO",
  },
  STARTER_MONTHLY: {
    label: "Başlangıç — Aylık (30 çalışana kadar)",
    amountKurus: PLANS.STARTER.priceMonthlyKurus,
    planTier: "STARTER",
  },
  STARTER_ANNUAL: {
    label: "Başlangıç — Yıllık · 2 Ay Bedava (30 çalışana kadar)",
    amountKurus: PLANS.STARTER.priceYearlyKurus,
    planTier: "STARTER",
  },
  PRO_MONTHLY: {
    label: "Profesyonel — Aylık (150 çalışana kadar)",
    amountKurus: PLANS.PRO.priceMonthlyKurus,
    planTier: "PRO",
  },
  PRO_ANNUAL: {
    label: "Profesyonel — Yıllık · 2 Ay Bedava (150 çalışana kadar)",
    amountKurus: PLANS.PRO.priceYearlyKurus,
    planTier: "PRO",
  },
  ENTERPRISE: {
    label: "Kurumsal — Sınırsız Çalışan & Özel Teklif",
    amountKurus: null,
    planTier: "ENTERPRISE",
  },
};

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const ip = getClientIp(request);
  const rl = checkRateLimit(`quote:${ip}`, 6, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await request.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Lütfen tüm zorunlu alanları doldurun." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const pkg = PACKAGE_LABELS[input.packageType];
    const sessionUser = await getSessionUser();
    const membership = sessionUser ? await getPrimaryMembership(sessionUser.id) : null;

    // Only users with explicit billing.manage permission may create a PENDING invoice on the company ledger
    let invoiceId: string | null = null;
    if (membership && hasPermission(membership.role, "billing.manage") && pkg.amountKurus) {
      const now = new Date();
      const periodEnd = new Date(now);
      if (input.packageType.endsWith("_ANNUAL")) {
        periodEnd.setFullYear(periodEnd.getFullYear() + 1);
      } else {
        periodEnd.setMonth(periodEnd.getMonth() + 1);
      }

      const invoice = await prisma.invoice.create({
        data: {
          companyId: membership.companyId,
          plan: pkg.planTier,
          amountKurus: pkg.amountKurus,
          currency: "TRY",
          status: InvoiceStatus.PENDING,
          providerRef: `EFT-${Date.now()}`,
          periodStart: now,
          periodEnd,
        },
      });
      invoiceId = invoice.id;
    }

    // Audit log for Super Admin visibility
    await prisma.auditLog.create({
      data: {
        actorId: sessionUser?.id ?? null,
        companyId: membership?.companyId ?? null,
        action: "BILLING_QUOTE_REQUEST",
        entityType: "QuoteRequest",
        entityId: invoiceId ?? input.email,
        metadata: {
          companyName: input.companyName,
          contactName: input.contactName,
          email: input.email,
          phone: input.phone,
          employeeCount: input.employeeCount,
          packageType: input.packageType,
          packageLabel: pkg.label,
          paymentMethod: input.paymentMethod,
          taxNumber: input.taxNumber || null,
          notes: input.notes || null,
          invoiceId,
        },
      },
    });

    // Notify all Super Admins in-app so no lead is ever missed
    const admins = await prisma.user.findMany({
      where: { role: GlobalRole.SYSTEM_ADMIN },
      select: { id: true, email: true },
    });

    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          type: NotificationType.BILLING,
          title: `Yeni Kurumsal Talep: ${input.companyName}`,
          message: `${input.contactName} (${input.phone} · ${input.email}) — ${pkg.label} · ${input.employeeCount} çalışan`,
          link: "/sistem-yonetimi",
        })),
      });
    }

    // Send email alert to sales/admin inbox if Resend is configured
    const salesRecipients = new Set<string>();
    if (process.env.SALES_EMAIL) salesRecipients.add(process.env.SALES_EMAIL.trim());
    for (const a of admins) {
      if (a.email) salesRecipients.add(a.email);
    }

    const summaryLines = [
      `Şirket: ${input.companyName}`,
      `Yetkili: ${input.contactName}`,
      `E-posta: ${input.email}`,
      `Telefon: ${input.phone}`,
      `Çalışan Sayısı: ${input.employeeCount}`,
      `Paket: ${pkg.label}`,
      `Ödeme Tercihi: ${input.paymentMethod === "EFT_INVOICE" ? "Havale / EFT + e-Fatura" : "Kredi Kartı"}`,
      input.taxNumber ? `Vergi No / Dairesi: ${input.taxNumber}` : null,
      input.notes ? `Not: ${input.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    await Promise.all(
      Array.from(salesRecipients).map((to) =>
        sendBrandedEmail({
          to,
          subject: `[Surprillo Satış] Yeni Talep — ${input.companyName}`,
          title: `Yeni Kurumsal Paket / Havale Talebi`,
          body: summaryLines,
          ctaLabel: "Süper Admin Paneline Git",
          ctaUrl: `${(process.env.NEXT_PUBLIC_APP_URL || "https://surprillo.com").replace(/\/+$/, "")}/sistem-yonetimi`,
        }).catch(() => undefined)
      )
    );

    return NextResponse.json({
      ok: true,
      invoiceId,
      message:
        "Talebiniz alındı! Proforma e-Fatura ve Havale/EFT bilgileri en kısa sürede e-postanıza iletilecektir.",
    });
  } catch {
    return NextResponse.json(
      { error: "Talep gönderilirken bir hata oluştu. Lütfen tekrar deneyin." },
      { status: 500 }
    );
  }
}
