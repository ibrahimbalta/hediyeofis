import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { getSessionUser } from "./session";
import { getRolePermissions, isManagerRole } from "@/modules/rbac/permissions";

export async function requirePageUser(options?: { requireCompany?: boolean }) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/giris");
  }

  const primaryMembership = user.memberships[0] ?? null;
  if (options?.requireCompany && !primaryMembership) {
    redirect("/sirket-olustur");
  }

  const unreadNotifications = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  const permissions = primaryMembership ? getRolePermissions(primaryMembership.role) : [];

  return {
    user,
    company: primaryMembership
      ? {
          id: primaryMembership.company.id,
          name: primaryMembership.company.name,
          slug: primaryMembership.company.slug,
          logoUrl: primaryMembership.company.logoUrl,
          brandColor: primaryMembership.company.brandColor,
          role: primaryMembership.role,
          departmentId: primaryMembership.departmentId,
          isManager: isManagerRole(primaryMembership.role),
          permissions,
        }
      : null,
    unreadNotifications,
  };
}
