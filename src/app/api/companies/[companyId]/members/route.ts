import { NextRequest, NextResponse } from "next/server";
import { MembershipRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";
import { canChangeRoleOf, isPrivilegedRole } from "@/modules/rbac/permissions";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const membership = await verifyCompanyMembership(user.id, companyId);
  if (!membership) return forbiddenResponse();

  const members = await prisma.membership.findMany({
    where: { companyId, isActive: true },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          department: true,
          jobTitle: true,
        },
      },
      department: { select: { id: true, name: true } },
    },
    orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
  });

  return NextResponse.json({
    members: members.map((m) => ({
      membershipId: m.id,
      userId: m.user.id,
      name: m.user.name,
      email: m.user.email,
      department: m.department?.name ?? m.user.department,
      departmentId: m.departmentId,
      jobTitle: m.user.jobTitle,
      role: m.role,
      joinedAt: m.joinedAt,
    })),
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const actor = await requireCompanyPermission(user.id, companyId, "members.manage");
  if (!actor) return forbiddenResponse("Çalışan yönetimi yetkiniz bulunmuyor.");

  try {
    const body = await request.json();
    const { targetUserId, role, isActive, departmentId } = body as {
      targetUserId?: string;
      role?: MembershipRole;
      isActive?: boolean;
      departmentId?: string | null;
    };

    if (!targetUserId) {
      return NextResponse.json({ error: "Hedef kullanıcı belirtilmedi." }, { status: 400 });
    }

    const target = await prisma.membership.findUnique({
      where: { userId_companyId: { userId: targetUserId, companyId } },
    });
    if (!target) {
      return NextResponse.json({ error: "Üyelik bulunamadı." }, { status: 404 });
    }

    if (role && role !== target.role) {
      if (!canChangeRoleOf(actor.role, target.role, role)) {
        return forbiddenResponse("Bu rol değişikliğini yapma yetkiniz bulunmuyor.");
      }
    }

    // Prevent demoting or deactivating the last OWNER/ADMIN of a company
    const removingPrivilege =
      isPrivilegedRole(target.role) &&
      ((role && !isPrivilegedRole(role)) || isActive === false);
    if (removingPrivilege) {
      const privilegedCount = await prisma.membership.count({
        where: {
          companyId,
          isActive: true,
          role: { in: [MembershipRole.OWNER, MembershipRole.ADMIN] },
        },
      });
      if (privilegedCount <= 1) {
        return NextResponse.json(
          { error: "Şirkette en az bir Şirket Sahibi veya Yönetici kalmalıdır." },
          { status: 400 }
        );
      }
    }

    if (departmentId) {
      const dept = await prisma.department.findFirst({ where: { id: departmentId, companyId } });
      if (!dept) {
        return NextResponse.json(
          { error: "Seçilen departman bu şirkete ait değil." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.membership.update({
      where: { userId_companyId: { userId: targetUserId, companyId } },
      data: {
        ...(role ? { role } : {}),
        ...(typeof isActive === "boolean" ? { isActive } : {}),
        ...(departmentId !== undefined ? { departmentId: departmentId || null } : {}),
      },
    });

    await writeAuditLog({
      companyId,
      actorId: user.id,
      action: "MEMBER_UPDATED",
      entityType: "Membership",
      entityId: updated.id,
      metadata: { targetUserId, role, isActive, departmentId },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ membership: updated });
  } catch (error) {
    console.error("[Update Member Error]", error);
    return NextResponse.json(
      { error: "Üye güncellenirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
