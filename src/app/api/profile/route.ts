import { NextRequest, NextResponse } from "next/server";
import { EventStatus, MembershipRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorizedResponse } from "@/lib/session";
import {
  csrfErrorResponse,
  generateSecureToken,
  getClientIp,
  hashPassword,
  verifyCsrfOrigin,
  verifyPassword,
} from "@/lib/security";
import { profileUpdateSchema } from "@/lib/validators";
import { writeAuditLog } from "@/lib/audit";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  return NextResponse.json({ user });
}

export async function PATCH(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const body = await request.json();
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Profil bilgileri geçersiz." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      department: parsed.data.department || null,
      jobTitle: parsed.data.jobTitle || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      department: true,
      jobTitle: true,
      role: true,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "PROFILE_UPDATED",
    entityType: "User",
    entityId: user.id,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({
    user: updated,
    message: "Profil bilgileriniz güncellendi.",
  });
}

export async function DELETE(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const body = (await request.json().catch(() => ({}))) as { password?: string };
  if (!body.password) {
    return NextResponse.json(
      { error: "Hesabınızı silmek için mevcut parolanızı girmelisiniz." },
      { status: 400 }
    );
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || !(await verifyPassword(body.password, dbUser.passwordHash))) {
    return NextResponse.json({ error: "Parola hatalı." }, { status: 403 });
  }

  // Refuse if sole OWNER/ADMIN of any company
  for (const m of user.memberships) {
    if (m.role === MembershipRole.OWNER || m.role === MembershipRole.ADMIN) {
      const count = await prisma.membership.count({
        where: {
          companyId: m.companyId,
          isActive: true,
          role: { in: [MembershipRole.OWNER, MembershipRole.ADMIN] },
        },
      });
      if (count <= 1) {
        return NextResponse.json(
          {
            error: `"${m.company.name}" şirketinin tek yöneticisisiniz. Hesabınızı silmeden önce başka bir yönetici atayın.`,
          },
          { status: 409 }
        );
      }
    }
  }

  // Refuse if participating in an active DRAWN event (not yet completed)
  const activeDrawn = await prisma.assignment.count({
    where: {
      OR: [{ giverId: user.id }, { receiverId: user.id }],
      event: { status: EventStatus.DRAWN },
    },
  });
  if (activeDrawn > 0) {
    return NextResponse.json(
      {
        error:
          "Çekilişi tamamlanmış ancak henüz sonlanmamış bir etkinlikte eşleşmeniz bulunduğu için hesabınız şu an silinemez.",
      },
      { status: 409 }
    );
  }

  const randomHash = await hashPassword(generateSecureToken(24));
  await prisma.$transaction([
    prisma.wishlist.deleteMany({ where: { userId: user.id } }),
    prisma.pushSubscription.deleteMany({ where: { userId: user.id } }),
    prisma.membership.updateMany({
      where: { userId: user.id },
      data: { isActive: false },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: {
        name: "Silinmiş Kullanıcı",
        email: `deleted-${user.id}@silindi.local`,
        passwordHash: randomHash,
        department: null,
        jobTitle: null,
        avatarUrl: null,
        deletedAt: new Date(),
      },
    }),
  ]);

  await writeAuditLog({
    actorId: user.id,
    action: "USER_ANONYMIZED_KVKK",
    entityType: "User",
    entityId: user.id,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ message: "Hesabınız KVKK kapsamında anonimleştirildi." });
}
