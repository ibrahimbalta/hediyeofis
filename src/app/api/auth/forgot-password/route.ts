import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendBrandedEmail } from "@/lib/email";
import { createPasswordResetToken } from "@/lib/password-reset";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";

const forgotSchema = z.object({
  email: z.string().trim().email(),
  locale: z.enum(["en", "tr", "de"]).optional(),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const ip = getClientIp(request);
  const rl = checkRateLimit(`forgot-pw:${ip}`, 5, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const body = await request.json().catch(() => null);
  const parsed = forgotSchema.safeParse(body);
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
    select: { id: true, name: true, email: true, passwordHash: true, deletedAt: true },
  });

  // Always return neutral success to prevent email enumeration
  if (user && !user.deletedAt && user.passwordHash) {
    const token = createPasswordResetToken(user.id, user.passwordHash);
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXTAUTH_URL ||
      "https://surprillo.com";
    const resetUrl = `${baseUrl.replace(/\/$/, "")}/sifre-sifirla?token=${encodeURIComponent(token)}`;

    const mailCopy =
      locale === "de"
        ? {
            subject: "Surprillo — Passwort zurücksetzen",
            title: "Passwort zurücksetzen",
            body: `Hallo ${user.name},\n\nSie haben das Zurücksetzen Ihres Surprillo-Passworts angefordert. Klicken Sie innerhalb von 60 Minuten auf den Button unten, um ein neues Passwort festzulegen.\n\nFalls Sie diese Anfrage nicht gestellt haben, können Sie diese E-Mail ignorieren.`,
            cta: "Neues Passwort festlegen",
          }
        : locale === "en"
          ? {
              subject: "Surprillo — Reset Your Password",
              title: "Reset your password",
              body: `Hi ${user.name},\n\nWe received a request to reset your Surprillo password. Click the button below within 60 minutes to choose a new password.\n\nIf you didn't request this, you can safely ignore this email.`,
              cta: "Set New Password",
            }
          : {
              subject: "Surprillo — Şifre Sıfırlama Bağlantısı",
              title: "Şifrenizi Sıfırlayın",
              body: `Merhaba ${user.name},\n\nSurprillo hesabınız için şifre sıfırlama talebi aldık. Yeni şifrenizi belirlemek için 60 dakika içinde aşağıdaki butona tıklayabilirsiniz.\n\nBu talebi siz oluşturmadıysanız bu e-postayı güvenle yok sayabilirsiniz.`,
              cta: "Yeni Şifre Belirle",
            };

    await sendBrandedEmail({
      to: user.email,
      subject: mailCopy.subject,
      title: mailCopy.title,
      body: mailCopy.body,
      ctaLabel: mailCopy.cta,
      ctaUrl: resetUrl,
    });
  }

  return NextResponse.json({
    ok: true,
    message:
      locale === "de"
        ? "Wenn ein Konto mit dieser E-Mail existiert, wurde ein Link zum Zurücksetzen gesendet."
        : locale === "en"
          ? "If an account exists for that email, a password reset link has been sent."
          : "Bu e-posta adresine kayıtlı bir hesap varsa, şifre sıfırlama bağlantısı gönderildi.",
  });
}
