import crypto from "node:crypto";
import type { PlanTier } from "@prisma/client";

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

/** Global EUR/USD pricing in minor units (cents) matching Surprillo international tiers. */
export function getStripeAmountCents(
  plan: PlanTier,
  billingCycle: "MONTHLY" | "ANNUAL"
): number | null {
  if (plan === "STARTER") return billingCycle === "ANNUAL" ? 15000 : 1500; // $150/yr or $15/mo
  if (plan === "PRO") return billingCycle === "ANNUAL" ? 39000 : 3900; // $390/yr or $39/mo
  return null;
}

export async function createStripeCheckoutSession(params: {
  invoiceId: string;
  companyId: string;
  companyName: string;
  plan: PlanTier;
  billingCycle: "MONTHLY" | "ANNUAL";
  currency: "eur" | "usd";
  amountCents: number;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ sessionId: string; url: string }> {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error("Stripe secret key is not configured.");
  }

  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("customer_email", params.customerEmail);
  form.set("success_url", params.successUrl);
  form.set("cancel_url", params.cancelUrl);
  form.set("client_reference_id", params.invoiceId);
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", params.currency);
  form.set("line_items[0][price_data][unit_amount]", String(params.amountCents));
  form.set(
    "line_items[0][price_data][product_data][name]",
    `Surprillo ${params.plan} (${params.billingCycle === "ANNUAL" ? "Annual" : "Monthly"}) — ${params.companyName}`
  );
  form.set("metadata[invoiceId]", params.invoiceId);
  form.set("metadata[companyId]", params.companyId);
  form.set("metadata[plan]", params.plan);
  form.set("metadata[billingCycle]", params.billingCycle);

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  const json = (await res.json()) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  };

  if (!res.ok || !json.id || !json.url) {
    throw new Error(json.error?.message || "Stripe checkout session failed.");
  }

  return { sessionId: json.id, url: json.url };
}

/**
 * Verifies Stripe-Signature header (`t=<ts>,v1=<hex>`) with 5-minute replay tolerance.
 */
export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((kv) => {
      const idx = kv.indexOf("=");
      return idx > 0 ? [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()] : ["", ""];
    })
  );

  const timestamp = Number(parts.t);
  const sig = parts.v1;
  if (!Number.isFinite(timestamp) || !sig) return false;

  // Reject events older than 5 minutes
  if (Math.abs(Math.floor(Date.now() / 1000) - timestamp) > 300) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
