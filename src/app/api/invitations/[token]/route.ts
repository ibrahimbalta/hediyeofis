import { NextRequest, NextResponse } from "next/server";
import { InvitationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorizedResponse } from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";
import { assertCanActivateMember, PlanLimitError } from "@/modules/billing/plans";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const rl = checkRateLimit(`invite-get:${getClientIp(request)}`, 30, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const { token } = await context.params;

  const [invitation, sessionUser] = await Promise.all([
    prisma.invitation.findUnique({
      where: { token },
      include: {
        company: { select: { id: true, name: true, industry: true } },
        invitedBy: { select: { name: true } },
      },
    }),
    getSessionUser(),
  ]);

  if (!invitation) {
    return NextResponse.json({ error: "Davet bağlantısı geçersiz." }, { status: 404 });
  }

  const isExpired = invitation.expiresAt < new Date();
  return NextResponse.json({
    invitation: {
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      status: isExpired && invitation.status === InvitationStatus.PENDING ? "EXPIRED" : invitation.status,
      expiresAt: invitation.expiresAt,
      company: invitation.company,
      invitedByName: invitation.invitedBy.name,
    },
    currentUserEmail: sessionUser?.email ?? null,
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const rl = checkRateLimit(`invite-post:${getClientIp(request)}`, 20, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse("Daveti kabul etmek için giriş yapmalısınız.");

  const { token } = await context.params;
  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: { company: true },
  });

  if (!invitation) {
    return NextResponse.json({ error: "Davet bulunamadı." }, { status: 404 });
  }

  if (invitation.status !== InvitationStatus.PENDING) {
    return NextResponse.json(
      { error: "Bu davet daha önce kullanılmış veya iptal edilmiş." },
      { status: 409 }
    );
  }

  if (invitation.expiresAt < new Date()) {
    await prisma.invitation.update({
      where: { id: invitation.id },
      data: { status: InvitationStatus.EXPIRED },
    });
    return NextResponse.json(
      { error: "Bu davet bağlantısının süresi dolmuştur." },
      { status: 410 }
    );
  }

  if (invitation.email.toLowerCase() !== user.email.toLowerCase()) {
    return NextResponse.json(
      {
        error: `Bu davet ${invitation.email} adresi için oluşturulmuştur. Lütfen ilgili hesapla giriş yapın.`,
      },
      { status: 403 }
    );
  }

  try {
    await assertCanActivateMember(invitation.companyId);
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    throw error;
  }

  await prisma.$transaction([
    prisma.membership.upsert({
      where: {
        userId_companyId: { userId: user.id, companyId: invitation.companyId },
      },
      create: {
        userId: user.id,
        companyId: invitation.companyId,
        role: invitation.role,
        departmentId: invitation.departmentId,
        isActive: true,
      },
      update: {
        role: invitation.role,
        ...(invitation.departmentId ? { departmentId: invitation.departmentId } : {}),
        isActive: true,
      },
    }),
    prisma.invitation.update({
      where: { id: invitation.id },
      data: {
        status: InvitationStatus.ACCEPTED,
        acceptedAt: new Date(),
      },
    }),
  ]);

  await writeAuditLog({
    companyId: invitation.companyId,
    actorId: user.id,
    action: "INVITATION_ACCEPTED",
    entityType: "Invitation",
    entityId: invitation.id,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({
    companyId: invitation.companyId,
    companyName: invitation.company.name,
    message: `${invitation.company.name} şirketine başarıyla katıldınız!`,
  });
}
