import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  checkRateLimit,
  hashPassword,
  verifyCsrfOrigin,
  verifyPassword,
} from "@/lib/security";
import {
  createPasswordResetToken,
  decodeResetTokenUserId,
  verifyPasswordResetToken,
} from "@/lib/password-reset";
import {
  packGiftNoteWithShipping,
  unpackGiftNoteWithShipping,
} from "@/lib/shipping";
import { verifyStripeWebhookSignature } from "@/modules/billing/providers/stripe";
import { loginSchema, wishlistSchema } from "@/lib/validators";

function makeReq(method: string, headers: Record<string, string>) {
  return new NextRequest("https://surprillo.com/api/test", {
    method,
    headers,
  });
}

describe("Production Security Hardening Tests", () => {
  describe("CSRF / Origin & Reverse-Proxy Protection", () => {
    it("allows safe GET requests regardless of origin", () => {
      const req = makeReq("GET", {
        host: "surprillo.com",
        origin: "https://evil.example",
      });
      expect(verifyCsrfOrigin(req)).toBe(true);
    });

    it("allows same-origin POST requests", () => {
      const req = makeReq("POST", {
        host: "surprillo.com",
        origin: "https://surprillo.com",
      });
      expect(verifyCsrfOrigin(req)).toBe(true);
    });

    it("supports x-forwarded-host behind Coolify/Traefik reverse proxies", () => {
      const req = makeReq("POST", {
        host: "localhost:3000",
        "x-forwarded-host": "surprillo.com",
        origin: "https://surprillo.com",
      });
      expect(verifyCsrfOrigin(req)).toBe(true);
    });

    it("blocks cross-origin POST requests", () => {
      const req = makeReq("POST", {
        host: "surprillo.com",
        origin: "https://attacker.example",
      });
      expect(verifyCsrfOrigin(req)).toBe(false);
    });

    it("blocks spoofed referer when origin header is omitted", () => {
      const req = makeReq("DELETE", {
        host: "surprillo.com",
        referer: "https://attacker.example/csrf.html",
      });
      expect(verifyCsrfOrigin(req)).toBe(false);
    });

    it("rejects malformed origin headers", () => {
      const req = makeReq("PATCH", {
        host: "surprillo.com",
        origin: "not-a-valid-url",
      });
      expect(verifyCsrfOrigin(req)).toBe(false);
    });
  });

  describe("Rate Limiter Enforcement", () => {
    it("enforces request caps and blocks excess attempts", () => {
      const key = `test-bucket-${Date.now()}`;
      expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
      expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
      const third = checkRateLimit(key, 2, 60_000);
      expect(third.allowed).toBe(false);
      expect(third.remaining).toBe(0);
    });
  });

  describe("Password Hashing (bcrypt)", () => {
    it("hashes passwords with bcrypt and rejects wrong passwords", async () => {
      const hash = await hashPassword("Surprillo2026!Secure");
      expect(hash).not.toContain("Surprillo2026!Secure");
      expect(hash.startsWith("$2")).toBe(true);
      expect(await verifyPassword("Surprillo2026!Secure", hash)).toBe(true);
      expect(await verifyPassword("WrongPassword123!", hash)).toBe(false);
    });
  });

  describe("Remote Shipping Address Packing & Resilience", () => {
    it("packs and unpacks remote shipping info cleanly", () => {
      const packed = packGiftNoteWithShipping("Kahve severim!", {
        mode: "REMOTE",
        city: "İstanbul / Kadıköy",
        phone: "0555 000 00 00",
        address: "Moda Cad. No:10",
      });
      const unpacked = unpackGiftNoteWithShipping(packed);
      expect(unpacked.note).toBe("Kahve severim!");
      expect(unpacked.shipping?.mode).toBe("REMOTE");
      expect(unpacked.shipping?.city).toBe("İstanbul / Kadıköy");
      expect(unpacked.shipping?.address).toBe("Moda Cad. No:10");
    });

    it("omits shipping payload when mode is OFFICE", () => {
      const packed = packGiftNoteWithShipping("Ofiste görüşürüz", {
        mode: "OFFICE",
        city: "İstanbul",
      });
      expect(packed).toBe("Ofiste görüşürüz");
      expect(unpackGiftNoteWithShipping(packed)).toEqual({
        note: "Ofiste görüşürüz",
        shipping: null,
      });
    });

    it("handles corrupted shipping marker safely without throwing", () => {
      const malformed = "Notum\n\n[[SURPRILLO_SHIPPING]]{bad-json";
      const unpacked = unpackGiftNoteWithShipping(malformed);
      expect(unpacked.shipping).toBeNull();
      expect(unpacked.note).toBe(malformed);
    });
  });

  describe("Input Validation Schemas", () => {
    it("rejects invalid login payloads", () => {
      expect(loginSchema.safeParse({ email: "not-an-email", password: "123" }).success).toBe(false);
    });

    it("enforces wishlist length limits", () => {
      expect(wishlistSchema.safeParse({ giftNote: "a".repeat(2001) }).success).toBe(false);
      expect(wishlistSchema.safeParse({ giftNote: "a".repeat(1500) }).success).toBe(true);
    });
  });

  describe("Password Reset Tokens & Stripe Webhook Signatures", () => {
    it("creates single-use HMAC reset token invalidated when password hash changes", () => {
      const token = createPasswordResetToken("user-123", "$2b$10$oldhash");
      expect(decodeResetTokenUserId(token)).toBe("user-123");
      expect(verifyPasswordResetToken(token, "user-123", "$2b$10$oldhash")).toBe(true);
      // After password reset, passwordHash changes -> old token is immediately rejected
      expect(verifyPasswordResetToken(token, "user-123", "$2b$10$newhash")).toBe(false);
      expect(verifyPasswordResetToken(token, "other-user", "$2b$10$oldhash")).toBe(false);
    });

    it("verifies valid Stripe webhook signatures and rejects tampered payloads", () => {
      const secret = "whsec_test_secret_123";
      const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
      const ts = Math.floor(Date.now() / 1000);
      const sig = crypto
        .createHmac("sha256", secret)
        .update(`${ts}.${payload}`)
        .digest("hex");

      expect(verifyStripeWebhookSignature(payload, `t=${ts},v1=${sig}`, secret)).toBe(true);
      expect(verifyStripeWebhookSignature(payload + " ", `t=${ts},v1=${sig}`, secret)).toBe(false);
      expect(verifyStripeWebhookSignature(payload, `t=${ts - 600},v1=${sig}`, secret)).toBe(false);
    });
  });
});
