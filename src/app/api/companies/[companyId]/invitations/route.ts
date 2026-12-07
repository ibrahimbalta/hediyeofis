import { NextRequest, NextResponse } from "next/server";
import { InvitationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { createInvitationSchema } from "@/lib/validators";
import { writeAuditLog } from "@/lib/audit";
import { canAssignRole } from "@/modules/rbac/permissions";
import { assertWithinMemberLimit, PlanLimitError } from "@/modules/billing/plans";
import { createInvitation, InvitationError } from "@/modules/invitations/create";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const actor = await requireCompanyPermission(user.id, companyId, "members.manage");
  if (!actor) return forbiddenResponse();

  const invitations = await prisma.invitation.findMany({
    where: { companyId },
    include: {
      invitedBy: { select: { name: true, email: true } },
      department: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ invitations });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const actor = await requireCompanyPermission(user.id, companyId, "members.manage");
  if (!actor) return forbiddenResponse("Çalışan davet etme yetkiniz bulunmuyor.");

  const rl = checkRateLimit(`invite:${companyId}:${user.id}`, 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await request.json();
    const parsed = createInvitationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Davet bilgileri geçersiz." },
        { status: 400 }
      );
    }

    const { email, role, departmentId, name } = parsed.data;
    if (!canAssignRole(actor.role, role)) {
      return forbiddenResponse("Bu rol ile davet gönderme yetkiniz bulunmuyor.");
    }

    await assertWithinMemberLimit(companyId, 1);

    const { invitation, inviteUrl } = await createInvitation({
      companyId,
      actor: { id: user.id, name: user.name },
      email,
      role,
      departmentId,
      name,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json(
      {
        invitation,
        inviteUrl,
        message: "Davet oluşturuldu ve gönderildi.",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    if (error instanceof InvitationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("[Create Invitation Error]", error);
    return NextResponse.json(
      { error: "Davet oluşturulurken bir hata oluştu." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const actor = await requireCompanyPermission(user.id, companyId, "members.manage");
  if (!actor) return forbiddenResponse();

  const invitationId = request.nextUrl.searchParams.get("invitationId");
  if (!invitationId) {
    return NextResponse.json({ error: "invitationId gereklidir." }, { status: 400 });
  }

  await prisma.invitation.updateMany({
    where: { id: invitationId, companyId, status: InvitationStatus.PENDING },
    data: { status: InvitationStatus.REVOKED },
  });

  await writeAuditLog({
    companyId,
    actorId: user.id,
    action: "INVITATION_REVOKED",
    entityType: "Invitation",
    entityId: invitationId,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ message: "Davet iptal edildi." });
}
