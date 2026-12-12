import crypto from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import {
  createPasswordResetToken,
  verifyPasswordResetToken,
} from "@/lib/password-reset";
import { createMagicLinkToken, verifyMagicLinkToken } from "@/lib/magic-link";
import { verifyStripeWebhookSignature } from "@/modules/billing/providers/stripe";
import { hasPermission } from "@/modules/rbac/permissions";
import { checkRateLimit } from "@/lib/security";

describe("Security Audit Remediation Verification", () => {
  const origNodeEnv = process.env.NODE_ENV;
  const origAuthSecret = process.env.AUTH_SECRET;
  const origNextAuthSecret = process.env.NEXTAUTH_SECRET;

  afterEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV = origNodeEnv;
    process.env.AUTH_SECRET = origAuthSecret;
    process.env.NEXTAUTH_SECRET = origNextAuthSecret;
  });

  it("FINDING-01: fails closed in production when AUTH_SECRET is missing", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    delete process.env.AUTH_SECRET;
    delete process.env.NEXTAUTH_SECRET;

    expect(() => createPasswordResetToken("user-1", "$2a$12$hash")).toThrow(
      /AUTH_SECRET is required in production/
    );
  });

  it("FINDING-01: issues single-use password reset token when AUTH_SECRET is configured", () => {
    process.env.AUTH_SECRET = "test-strong-secret-key-at-least-32-chars";
    const token = createPasswordResetToken("user-1", "old-hash");
    expect(verifyPasswordResetToken(token, "user-1", "old-hash")).toBe(true);
    // Single-use guarantee: invalidated immediately when password hash changes
    expect(verifyPasswordResetToken(token, "user-1", "new-hash")).toBe(false);
    // Bound to user ID
    expect(verifyPasswordResetToken(token, "user-2", "old-hash")).toBe(false);
  });

  it("FINDING-02: prevents regular EMPLOYEE from having billing.manage permission", () => {
    expect(hasPermission("EMPLOYEE", "billing.manage")).toBe(false);
    expect(hasPermission("EVENT_MANAGER", "billing.manage")).toBe(false);
    expect(hasPermission("DEPARTMENT_MANAGER", "billing.manage")).toBe(false);
    expect(hasPermission("OWNER", "billing.manage")).toBe(true);
    expect(hasPermission("ADMIN", "billing.manage")).toBe(true);
  });

  it("FINDING-03: Stripe webhook signature verifies HMAC and rejects replayed (>5m) timestamps", () => {
    const secret = "whsec_unit_test_secret";
    const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
    const nowTs = Math.floor(Date.now() / 1000);
    const validSig = crypto
      .createHmac("sha256", secret)
      .update(`${nowTs}.${payload}`)
      .digest("hex");

    expect(verifyStripeWebhookSignature(payload, `t=${nowTs},v1=${validSig}`, secret)).toBe(true);
    expect(verifyStripeWebhookSignature(payload, `t=${nowTs},v1=deadbeef`, secret)).toBe(false);

    // Expired timestamp (10 minutes old) must be rejected
    const oldTs = nowTs - 600;
    const oldSig = crypto
      .createHmac("sha256", secret)
      .update(`${oldTs}.${payload}`)
      .digest("hex");
    expect(verifyStripeWebhookSignature(payload, `t=${oldTs},v1=${oldSig}`, secret)).toBe(false);
  });

  it("FINDING-06/07: enforces sliding window rate limit accurately", () => {
    const bucket = `audit-test-${Date.now()}`;
    expect(checkRateLimit(bucket, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(bucket, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(bucket, 2, 60_000).allowed).toBe(false);
  });

  it("MAGIC LINK: signs, verifies, rejects tampering, and fails closed in production", () => {
    process.env.AUTH_SECRET = "test-strong-secret-key-at-least-32-chars";
    const token = createMagicLinkToken("u-42", "Ayse@Company.com");
    const verified = verifyMagicLinkToken(token);
    expect(verified).toEqual({ userId: "u-42", email: "ayse@company.com" });
    expect(verifyMagicLinkToken(`${token}tampered`)).toBeNull();

    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    delete process.env.AUTH_SECRET;
    delete process.env.NEXTAUTH_SECRET;
    expect(() => createMagicLinkToken("u-42", "ayse@company.com")).toThrow(
      /AUTH_SECRET is required in production/
    );
  });
});
