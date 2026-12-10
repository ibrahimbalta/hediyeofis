import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import {
  decodeResetTokenUserId,
  verifyPasswordResetToken,
} from "@/lib/password-reset";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  hashPassword,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";

const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(128),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const ip = getClientIp(request);
  const rl = checkRateLimit(`reset-pw:${ip}`, 10, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const body = await request.json().catch(() => null);
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Şifre en az 8 karakter olmalıdır." },
      { status: 400 }
    );
  }

  const userId = decodeResetTokenUserId(parsed.data.token);
  if (!userId) {
    return NextResponse.json(
      { error: "Şifre sıfırlama bağlantısı geçersiz veya süresi dolmuş." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true, deletedAt: true },
  });

  if (
    !user ||
    user.deletedAt ||
    !verifyPasswordResetToken(parsed.data.token, user.id, user.passwordHash)
  ) {
    return NextResponse.json(
      { error: "Şifre sıfırlama bağlantısı geçersiz veya daha önce kullanılmış." },
      { status: 400 }
    );
  }

  const nextHash = await hashPassword(parsed.data.password);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: nextHash },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "PASSWORD_RESET_COMPLETED",
    entityType: "User",
    entityId: user.id,
    ipAddress: ip,
  });

  return NextResponse.json({
    ok: true,
    message: "Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz.",
  });
}
