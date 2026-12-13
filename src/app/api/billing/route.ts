import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getPrimaryMembership,
  getSessionUser,
  unauthorizedResponse,
} from "@/lib/session";
import { hasPermission } from "@/modules/rbac/permissions";
import { getCompanyPlan, getCompanyUsage, PLANS } from "@/modules/billing/plans";
import { getActivePaymentProvider } from "@/modules/billing/providers/iyzico";
import { isStripeConfigured } from "@/modules/billing/providers/stripe";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const membership = await getPrimaryMembership(user.id);
  if (!membership || !hasPermission(membership.role, "billing.manage")) {
    return forbiddenResponse("Abonelik ve fatura bilgilerini görüntüleme yetkiniz yok.");
  }

  const [planInfo, usage, invoices] = await Promise.all([
    getCompanyPlan(membership.companyId),
    getCompanyUsage(membership.companyId),
    prisma.invoice.findMany({
      where: { companyId: membership.companyId },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  const provider = getActivePaymentProvider();
  const stripeReady = isStripeConfigured();

  return NextResponse.json({
    companyId: membership.companyId,
    plan: planInfo,
    usage,
    plans: PLANS,
    invoices,
    paymentConfigured: provider.isConfigured() || stripeReady,
    paymentProvider: provider.isConfigured() ? provider.id : stripeReady ? "stripe" : provider.id,
    stripeConfigured: stripeReady,
    salesEmail: process.env.NEXT_PUBLIC_SALES_EMAIL || "ibrahimbalta@surprillo.com",
  });
}
