import { NextRequest, NextResponse } from "next/server";
import { InvoiceStatus, PlanTier, SubscriptionStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  isSystemAdmin,
  unauthorizedResponse,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";

const subscriptionUpdateSchema = z.object({
  plan: z.enum(["FREE", "STARTER", "PRO", "ENTERPRISE"]),
  status: z.enum(["NONE", "TRIALING", "ACTIVE", "PAST_DUE", "CANCELED"]).optional(),
  currentPeriodEnd: z.string().datetime().nullable().optional(),
  recordManualInvoice: z.boolean().optional(),
  amountKurus: z.number().int().min(0).max(500_000_000).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();
  if (!isSystemAdmin(user.role)) {
    return forbiddenResponse(
      "Süper Admin yetkisi gerekli. Başka bir sekmede farklı bir hesapla giriş yaptıysanız lütfen Süper Admin hesabıyla tekrar giriş yapın."
    );
  }

  const { companyId } = await context.params;
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) {
    return NextResponse.json({ error: "Şirket bulunamadı." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = subscriptionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Geçersiz abonelik bilgileri." },
      { status: 400 }
    );
  }

  const plan = parsed.data.plan as PlanTier;
  const status = (parsed.data.status ??
    (plan === "FREE" ? SubscriptionStatus.NONE : SubscriptionStatus.ACTIVE)) as SubscriptionStatus;

  const periodEndDate =
    parsed.data.currentPeriodEnd === undefined
      ? undefined
      : parsed.data.currentPeriodEnd === null
        ? null
        : new Date(parsed.data.currentPeriodEnd);

  const subscription = await prisma.subscription.upsert({
    where: { companyId },
    create: {
      companyId,
      plan,
      status,
      provider: "MANUAL",
      currentPeriodEnd: periodEndDate ?? null,
    },
    update: {
      plan,
      status,
      provider: "MANUAL",
      ...(periodEndDate !== undefined ? { currentPeriodEnd: periodEndDate } : {}),
    },
  });

  let createdInvoice = null;
  if (parsed.data.recordManualInvoice && (parsed.data.amountKurus ?? 0) > 0) {
    const now = new Date();
    const end =
      periodEndDate ?? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    createdInvoice = await prisma.invoice.create({
      data: {
        companyId,
        plan,
        amountKurus: parsed.data.amountKurus ?? 0,
        currency: "TRY",
        status: InvoiceStatus.PAID,
        periodStart: now,
        periodEnd: end,
        providerRef: `MANUAL-${Date.now()}`,
        paidAt: now,
      },
    });
  }

  await writeAuditLog({
    companyId,
    actorId: user.id,
    action: "SUBSCRIPTION_PLAN_OVERRIDDEN",
    entityType: "Subscription",
    entityId: subscription.id,
    metadata: {
      plan,
      status,
      currentPeriodEnd: subscription.currentPeriodEnd?.toISOString() ?? null,
      invoiceId: createdInvoice?.id ?? null,
    },
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({
    subscription,
    invoice: createdInvoice,
    message: "Şirket aboneliği güncellendi.",
  });
}
