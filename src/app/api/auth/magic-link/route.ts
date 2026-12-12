import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendBrandedEmail } from "@/lib/email";
import { writeAuditLog } from "@/lib/audit";
import { createMagicLinkToken } from "@/lib/magic-link";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";

const magicSchema = z.object({
  email: z.string().trim().email(),
  locale: z.enum(["en", "tr", "de"]).optional(),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const ip = getClientIp(request);
  const rl = checkRateLimit(`magic-link:${ip}`, 5, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const body = await request.json().catch(() => null);
  const parsed = magicSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Lütfen geçerli bir e-posta adresi girin." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const locale = parsed.data.locale ?? "tr";

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, deletedAt: true },
  });

  // Always return a neutral success response to prevent email enumeration
  if (user && !user.deletedAt) {
    const token = createMagicLinkToken(user.id, user.email);
    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.AUTH_URL ||
      "https://surprillo.com"
    ).replace(/\/+$/, "");
    const magicUrl = `${baseUrl}/giris?magic=${encodeURIComponent(token)}`;

    const mailCopy =
      locale === "de"
        ? {
            subject: "Surprillo — Ihr 1-Klick-Anmeldelink",
            title: "Ohne Passwort anmelden",
            body: `Hallo ${user.name},\n\nklicken Sie innerhalb von 15 Minuten auf den Button unten, um sich direkt und ohne Passwort in Ihrem Surprillo-Konto anzumelden.`,
            cta: "Mit 1 Klick anmelden",
          }
        : locale === "en"
          ? {
              subject: "Surprillo — Your 1-Click Sign-In Link",
              title: "Sign in without a password",
              body: `Hi ${user.name},\n\nClick the button below within 15 minutes to sign in directly to your Surprillo workspace — no password required.`,
              cta: "Sign In with 1 Click",
            }
          : {
              subject: "Surprillo — Tek Tıkla Şifresiz Giriş Bağlantınız",
              title: "Şifresiz Tek Tıkla Giriş",
              body: `Merhaba ${user.name},\n\nSurprillo hesabınıza parola girmeden doğrudan giriş yapmak için 15 dakika içinde aşağıdaki butona tıklayabilirsiniz.`,
              cta: "Tek Tıkla Giriş Yap",
            };

    await sendBrandedEmail({
      to: user.email,
      subject: mailCopy.subject,
      title: mailCopy.title,
      body: mailCopy.body,
      ctaLabel: mailCopy.cta,
      ctaUrl: magicUrl,
    });

    await writeAuditLog({
      actorId: user.id,
      action: "AUTH_MAGIC_LINK_SENT",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });
  }

  return NextResponse.json({
    ok: true,
    message:
      locale === "de"
        ? "Falls ein Konto existiert, wurde ein 1-Klick-Anmeldelink an Ihre E-Mail gesendet."
        : locale === "en"
          ? "If an account exists for that email, a 1-click sign-in link has been sent."
          : "Bu e-posta adresine kayıtlı bir hesap varsa, 15 dakika geçerli tek tıkla giriş bağlantısı gönderildi.",
  });
}
