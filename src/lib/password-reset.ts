import crypto from "node:crypto";

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function getSigningSecret(passwordHash: string): string {
  const configured = (process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "").trim();
  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "AUTH_SECRET is required in production to sign password reset tokens."
      );
    }
    return `surprillo-dev-only-secret:${passwordHash}`;
  }
  // Mixing the user's current passwordHash makes the token single-use automatically:
  // as soon as the password is updated, any previously issued token becomes invalid.
  return `${configured}:${passwordHash}`;
}

export function createPasswordResetToken(userId: string, passwordHash: string): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret(passwordHash))
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function decodeResetTokenUserId(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  try {
    const parsed = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8")) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

export function verifyPasswordResetToken(
  token: string,
  userId: string,
  passwordHash: string
): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: string;
      exp?: number;
    };
    if (parsed.uid !== userId || !parsed.exp || Date.now() > parsed.exp) {
      return false;
    }

    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret(passwordHash))
      .update(payload)
      .digest("base64url");

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
