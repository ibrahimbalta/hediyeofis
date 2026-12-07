import { GlobalRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "./auth";
import { prisma } from "./prisma";
import { canManageEvent, hasPermission, type Permission } from "@/modules/rbac/permissions";

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const raw = process.env.SUPER_ADMIN_EMAILS || "";
  if (!raw.trim()) return false;
  const allowed = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

export async function getSessionUser() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      jobTitle: true,
      avatarUrl: true,
      kvkkConsentAt: true,
      deletedAt: true,
      createdAt: true,
      memberships: {
        where: { isActive: true },
        include: {
          company: {
            select: {
              id: true,
              name: true,
              slug: true,
              industry: true,
              logoUrl: true,
              brandColor: true,
            },
          },
        },
        orderBy: { joinedAt: "asc" },
      },
    },
  });

  if (!user || user.deletedAt) return null;

  if (user.role !== GlobalRole.SYSTEM_ADMIN && isSuperAdminEmail(user.email)) {
    return { ...user, role: GlobalRole.SYSTEM_ADMIN };
  }

  return user;
}

export async function getPrimaryMembership(userId: string, preferredCompanyId?: string) {
  if (preferredCompanyId) {
    const specific = await prisma.membership.findUnique({
      where: {
        userId_companyId: { userId, companyId: preferredCompanyId },
      },
      include: { company: true },
    });
    if (specific && specific.isActive) return specific;
  }

  return prisma.membership.findFirst({
    where: { userId, isActive: true },
    include: { company: true },
    orderBy: { joinedAt: "asc" },
  });
}

export async function verifyCompanyMembership(userId: string, companyId: string) {
  const membership = await prisma.membership.findUnique({
    where: { userId_companyId: { userId, companyId } },
  });

  if (!membership || !membership.isActive) {
    return null;
  }
  return membership;
}

export async function requireCompanyPermission(
  userId: string,
  companyId: string,
  permission: Permission
) {
  const membership = await verifyCompanyMembership(userId, companyId);
  if (!membership || !hasPermission(membership.role, permission)) {
    return null;
  }
  return membership;
}

/**
 * Returns the membership if the user may manage the given event
 * (events.manage, or department-manager scoped rule).
 */
export async function requireEventManager(
  userId: string,
  event: { companyId: string; scope: "COMPANY" | "DEPARTMENTS"; departments?: Array<{ departmentId: string }> }
) {
  const membership = await verifyCompanyMembership(userId, event.companyId);
  if (!membership || !canManageEvent(membership, event)) {
    return null;
  }
  return membership;
}

export function isSystemAdmin(role?: GlobalRole | string | null): boolean {
  return role === GlobalRole.SYSTEM_ADMIN;
}

export function unauthorizedResponse(message = "Bu işlem için giriş yapmalısınız.") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbiddenResponse(
  message = "Bu kaynağa erişim yetkiniz bulunmamaktadır."
) {
  return NextResponse.json({ error: message }, { status: 403 });
}
