import { NextRequest, NextResponse } from "next/server";
import { InvoiceStatus, PaymentStatus, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { verifyStripeWebhookSignature } from "@/modules/billing/providers/stripe";

interface StripeEvent {
  id: string;
  type: string;
  data?: {
    object?: {
      id?: string;
      payment_status?: string;
      client_reference_id?: string;
      metadata?: {
        invoiceId?: string;
        companyId?: string;
      };
    };
  };
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook secret not configured." }, { status: 503 });
  }

  const rawBody = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!verifyStripeWebhookSignature(rawBody, sig, webhookSecret)) {
    return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody) as StripeEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const obj = event.data?.object;
    const invoiceId = obj?.metadata?.invoiceId || obj?.client_reference_id;
    if (invoiceId && obj?.payment_status === "paid") {
      const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
      if (invoice && invoice.status !== InvoiceStatus.PAID) {
        const now = new Date();
        await prisma.$transaction([
          prisma.invoice.update({
            where: { id: invoice.id },
            data: { status: InvoiceStatus.PAID, paidAt: now },
          }),
          prisma.payment.updateMany({
            where: { invoiceId: invoice.id },
            data: {
              status: PaymentStatus.SUCCEEDED,
              providerPaymentId: obj.id ?? null,
            },
          }),
          prisma.subscription.upsert({
            where: { companyId: invoice.companyId },
            create: {
              companyId: invoice.companyId,
              plan: invoice.plan,
              status: SubscriptionStatus.ACTIVE,
              provider: "stripe",
              providerRef: obj.id ?? invoice.providerRef,
              currentPeriodEnd: invoice.periodEnd,
            },
            update: {
              plan: invoice.plan,
              status: SubscriptionStatus.ACTIVE,
              provider: "stripe",
              providerRef: obj.id ?? invoice.providerRef,
              currentPeriodEnd: invoice.periodEnd,
            },
          }),
        ]);

        await writeAuditLog({
          companyId: invoice.companyId,
          action: "SUBSCRIPTION_ACTIVATED_STRIPE",
          entityType: "Invoice",
          entityId: invoice.id,
          metadata: { plan: invoice.plan, stripeSessionId: obj.id ?? null },
        });
      }
    }
  }

  return NextResponse.json({ received: true });
}
