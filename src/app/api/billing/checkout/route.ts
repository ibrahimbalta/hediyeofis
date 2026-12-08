import { NextRequest, NextResponse } from "next/server";
import { InvoiceStatus, PaymentStatus, PlanTier } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getPrimaryMembership,
  getSessionUser,
  unauthorizedResponse,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { hasPermission } from "@/modules/rbac/permissions";
import { PLANS } from "@/modules/billing/plans";
import { getActivePaymentProvider } from "@/modules/billing/providers/iyzico";

const checkoutSchema = z.object({
  plan: z.enum(["STARTER", "PRO"]),
  billingCycle: z.enum(["MONTHLY", "ANNUAL"]).default("MONTHLY"),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const membership = await getPrimaryMembership(user.id);
  if (!membership || !hasPermission(membership.role, "billing.manage")) {
    return forbiddenResponse("Ödeme başlatma yetkiniz bulunmuyor.");
  }

  const rl = checkRateLimit(`checkout:${membership.companyId}`, 10, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const body = await request.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz paket seçimi." }, { status: 400 });
  }

  const provider = getActivePaymentProvider();
  if (!provider.isConfigured()) {
    return NextResponse.json(
      {
        error:
          "Online ödeme henüz yapılandırılmadı. Kurumsal satış için iletişime geçin.",
      },
      { status: 503 }
    );
  }

  const planDef = PLANS[parsed.data.plan as PlanTier];
  const isAnnual = parsed.data.billingCycle === "ANNUAL";
  const amountKurus = isAnnual ? planDef.priceYearlyKurus : planDef.priceMonthlyKurus;
  if (!amountKurus) {
    return NextResponse.json({ error: "Bu paket için kurumsal satışla iletişime geçin." }, { status: 400 });
  }

  const now = new Date();
  const periodEnd = new Date(now);
  if (isAnnual) {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  } else {
    periodEnd.setMonth(periodEnd.getMonth() + 1);
  }

  const invoice = await prisma.invoice.create({
    data: {
      companyId: membership.companyId,
      plan: planDef.tier,
      amountKurus,
      currency: "TRY",
      status: InvoiceStatus.PENDING,
      periodStart: now,
      periodEnd,
    },
  });

  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      provider: provider.id,
      status: PaymentStatus.INITIATED,
    },
  });

  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const result = await provider.createCheckout({
      invoiceId: invoice.id,
      companyId: membership.companyId,
      companyName: membership.company.name,
      plan: planDef.tier,
      amountKurus,
      buyer: {
        id: user.id,
        name: user.name,
        email: user.email,
        ip: getClientIp(request),
      },
      callbackUrl: `${baseUrl}/api/billing/callback/iyzico`,
    });

    await prisma.invoice.update({
      where: { id: invoice.id },
      data: { providerRef: result.token },
    });

    return NextResponse.json({
      invoiceId: invoice.id,
      paymentId: payment.id,
      checkoutFormContent: result.checkoutFormContent,
      paymentPageUrl: result.paymentPageUrl,
    });
  } catch (error) {
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.FAILED,
          errorMessage: error instanceof Error ? error.message : "Ödeme başlatılamadı.",
        },
      }),
      prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: InvoiceStatus.FAILED },
      }),
    ]);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Ödeme başlatılırken hata oluştu.",
      },
      { status: 502 }
    );
  }
}
