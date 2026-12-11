import { NextRequest, NextResponse } from "next/server";
import { GlobalRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  isSystemAdmin,
  unauthorizedResponse,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  hashPassword,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";

const updateUserSchema = z.object({
  role: z.enum(["USER", "SYSTEM_ADMIN"]).optional(),
  suspended: z.boolean().optional(),
  newPassword: z.string().min(8, "Parola en az 8 karakter olmalıdır.").max(128).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const actor = await getSessionUser();
  if (!actor) return unauthorizedResponse();
  if (!isSystemAdmin(actor.role)) return forbiddenResponse();

  const rl = checkRateLimit(`admin:user:${actor.id}`, 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const { userId } = await context.params;
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, deletedAt: true },
  });

  if (!target) {
    return NextResponse.json({ error: "Kullanıcı bulunamadı." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Geçersiz kullanıcı güncellemesi." },
      { status: 400 }
    );
  }

  // Self-lockout protection
  if (target.id === actor.id) {
    if (parsed.data.role === "USER") {
      return NextResponse.json(
        { error: "Kendi Süper Admin yetkinizi kaldıramazsınız." },
        { status: 400 }
      );
    }
    if (parsed.data.suspended === true) {
      return NextResponse.json(
        { error: "Kendi hesabınızı askıya alamazsınız." },
        { status: 400 }
      );
    }
  }

  const updateData: {
    role?: GlobalRole;
    deletedAt?: Date | null;
    passwordHash?: string;
  } = {};

  if (parsed.data.role !== undefined) {
    updateData.role = parsed.data.role as GlobalRole;
  }
  if (parsed.data.suspended !== undefined) {
    updateData.deletedAt = parsed.data.suspended ? new Date() : null;
  }
  if (parsed.data.newPassword) {
    updateData.passwordHash = await hashPassword(parsed.data.newPassword);
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      deletedAt: true,
      createdAt: true,
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "ADMIN_USER_UPDATED",
    entityType: "User",
    entityId: updated.id,
    metadata: {
      targetEmail: updated.email,
      roleChangedTo: parsed.data.role ?? null,
      suspendedChangedTo: parsed.data.suspended ?? null,
      passwordReset: Boolean(parsed.data.newPassword),
    },
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({
    user: updated,
    message: "Kullanıcı bilgileri güncellendi.",
  });
}
