import { NextRequest, NextResponse } from "next/server";
import {
  InvoiceStatus,
  NotificationType,
  PaymentStatus,
  SubscriptionStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { notifyUser } from "@/lib/notifications";
import { iyzicoProvider } from "@/modules/billing/providers/iyzico";

/**
 * iyzico Checkout Form server-to-server callback.
 * CSRF-exempt by design; verifies payment authenticity directly with iyzico's
 * retrieve API using the posted token.
 */
export async function POST(request: NextRequest) {
  if (!iyzicoProvider.isConfigured()) {
    return NextResponse.json({ error: "Ödeme sağlayıcısı yapılandırılmadı." }, { status: 503 });
  }

  let token = "";
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = (await request.json().catch(() => ({}))) as { token?: string };
    token = json.token ?? "";
  } else {
    const form = await request.formData().catch(() => null);
    token = String(form?.get("token") ?? "");
  }

  if (!token) {
    return NextResponse.json({ error: "Ödeme tokenı eksik." }, { status: 400 });
  }

  const invoice = await prisma.invoice.findFirst({
    where: { providerRef: token },
    include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!invoice) {
    return NextResponse.json({ error: "Fatura bulunamadı." }, { status: 404 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Idempotency: ignore duplicate callbacks for already paid invoices
  if (invoice.status === InvoiceStatus.PAID) {
    return NextResponse.redirect(`${baseUrl}/abonelik?durum=basarili`, 303);
  }

  const result = await iyzicoProvider.retrieveResult(token);
  const latestPayment = invoice.payments[0];

  if (result.status === "SUCCESS") {
    const now = new Date();
    const fallbackEnd = new Date(now);
    fallbackEnd.setMonth(fallbackEnd.getMonth() + 1);
    const periodEnd =
      invoice.periodEnd && invoice.periodEnd.getTime() > now.getTime()
        ? invoice.periodEnd
        : fallbackEnd;

    const activated = await prisma.$transaction(async (tx) => {
      const locked = await tx.invoice.updateMany({
        where: { id: invoice.id, status: { not: InvoiceStatus.PAID } },
        data: { status: InvoiceStatus.PAID, paidAt: now },
      });
      if (locked.count === 0) return false;

      if (latestPayment) {
        await tx.payment.update({
          where: { id: latestPayment.id },
          data: {
            status: PaymentStatus.SUCCEEDED,
            providerPaymentId: result.providerPaymentId ?? null,
          },
        });
      }
      await tx.subscription.upsert({
        where: { companyId: invoice.companyId },
        create: {
          companyId: invoice.companyId,
          plan: invoice.plan,
          status: SubscriptionStatus.ACTIVE,
          provider: iyzicoProvider.id,
          providerRef: result.providerPaymentId ?? token,
          currentPeriodEnd: periodEnd,
        },
        update: {
          plan: invoice.plan,
          status: SubscriptionStatus.ACTIVE,
          provider: iyzicoProvider.id,
          providerRef: result.providerPaymentId ?? token,
          currentPeriodEnd: periodEnd,
        },
      });
      return true;
    });

    if (!activated) {
      return NextResponse.redirect(`${baseUrl}/abonelik?durum=basarili`, 303);
    }

    await writeAuditLog({
      companyId: invoice.companyId,
      action: "SUBSCRIPTION_PAID",
      entityType: "Invoice",
      entityId: invoice.id,
      metadata: { plan: invoice.plan, amountKurus: invoice.amountKurus },
    });

    const owners = await prisma.membership.findMany({
      where: {
        companyId: invoice.companyId,
        isActive: true,
        role: { in: ["OWNER", "ADMIN"] },
      },
      include: { user: { select: { id: true, email: true } } },
    });
    for (const o of owners) {
      await notifyUser({
        userId: o.user.id,
        userEmail: o.user.email,
        companyId: invoice.companyId,
        type: NotificationType.BILLING,
        title: `Aboneliğiniz ${invoice.plan} paketine yükseltildi`,
        message: `Ödemeniz onaylandı ve şirket paketiniz ${invoice.plan} olarak aktif edildi.`,
        link: "/abonelik",
      });
    }

    return NextResponse.redirect(`${baseUrl}/abonelik?durum=basarili`, 303);
  }

  await prisma.$transaction([
    ...(latestPayment
      ? [
          prisma.payment.update({
            where: { id: latestPayment.id },
            data: {
              status: PaymentStatus.FAILED,
              errorMessage: result.errorMessage ?? "Ödeme başarısız.",
            },
          }),
        ]
      : []),
    prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: InvoiceStatus.FAILED },
    }),
  ]);

  return NextResponse.redirect(`${baseUrl}/abonelik?durum=basarisiz`, 303);
}
