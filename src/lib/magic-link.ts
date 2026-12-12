import crypto from "node:crypto";

const MAGIC_TTL_MS = 15 * 60 * 1000; // 15 minutes

function getMagicSigningSecret(): string {
  const configured = (process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "").trim();
  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET is required in production to sign magic-link tokens.");
    }
    return "surprillo-dev-only-magic-secret";
  }
  return `${configured}:magic-link-v1`;
}

export function createMagicLinkToken(userId: string, email: string): string {
  const exp = Date.now() + MAGIC_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, eml: email.trim().toLowerCase(), exp })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getMagicSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyMagicLinkToken(
  token: string
): { userId: string; email: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getMagicSigningSecret())
      .update(payload)
      .digest("base64url");

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: string;
      eml?: string;
      exp?: number;
    };

    if (!parsed.uid || !parsed.eml || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }

    return { userId: parsed.uid, email: parsed.eml };
  } catch {
    return null;
  }
}
