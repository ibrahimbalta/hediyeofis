import { MembershipRole } from "@prisma/client";

export type Permission =
  | "company.manage"
  | "billing.manage"
  | "members.manage"
  | "departments.manage"
  | "events.manage"
  | "reports.view"
  | "community.moderate";

export const ALL_PERMISSIONS: Permission[] = [
  "company.manage",
  "billing.manage",
  "members.manage",
  "departments.manage",
  "events.manage",
  "reports.view",
  "community.moderate",
];

const ROLE_PERMISSIONS: Record<MembershipRole, Permission[]> = {
  OWNER: ALL_PERMISSIONS,
  ADMIN: ALL_PERMISSIONS,
  HR_MANAGER: [
    "members.manage",
    "departments.manage",
    "events.manage",
    "reports.view",
    "community.moderate",
  ],
  EVENT_MANAGER: ["events.manage"],
  // Department managers only manage events scoped to their own department
  // (checked in canManageEvent); the base permission is intentionally limited.
  DEPARTMENT_MANAGER: ["events.manage"],
  EMPLOYEE: [],
};

export const ROLE_LABELS: Record<MembershipRole, string> = {
  OWNER: "Şirket Sahibi",
  ADMIN: "Yönetici (Tam Yetki)",
  HR_MANAGER: "İK Yöneticisi",
  EVENT_MANAGER: "Etkinlik Yöneticisi",
  DEPARTMENT_MANAGER: "Departman Yöneticisi",
  EMPLOYEE: "Çalışan",
};

export function getRolePermissions(role: MembershipRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function hasPermission(role: MembershipRole, permission: Permission): boolean {
  return getRolePermissions(role).includes(permission);
}

export function isManagerRole(role: MembershipRole): boolean {
  return getRolePermissions(role).length > 0;
}

interface MembershipLike {
  role: MembershipRole;
  departmentId?: string | null;
}

interface EventLike {
  scope: "COMPANY" | "DEPARTMENTS";
  departments?: Array<{ departmentId: string }>;
}

/**
 * Whether a membership may manage (edit/draw/remind) a given event.
 * Department managers may only manage department-scoped events whose
 * departments are all their own department.
 */
export function canManageEvent(membership: MembershipLike, event: EventLike): boolean {
  if (membership.role === "DEPARTMENT_MANAGER") {
    if (event.scope !== "DEPARTMENTS" || !membership.departmentId) return false;
    const depts = event.departments ?? [];
    return depts.length > 0 && depts.every((d) => d.departmentId === membership.departmentId);
  }
  return hasPermission(membership.role, "events.manage");
}

const PRIVILEGED: MembershipRole[] = ["OWNER", "ADMIN"];

/**
 * Whether `actorRole` can grant `targetRole` to someone else.
 * Only OWNER/ADMIN may grant or revoke OWNER/ADMIN; HR may assign the
 * operational roles; nobody else can assign roles.
 */
export function canAssignRole(actorRole: MembershipRole, targetRole: MembershipRole): boolean {
  if (PRIVILEGED.includes(actorRole)) return true;
  if (actorRole === "HR_MANAGER") {
    return (
      targetRole === "EVENT_MANAGER" ||
      targetRole === "DEPARTMENT_MANAGER" ||
      targetRole === "EMPLOYEE"
    );
  }
  return false;
}

/** Whether changing a member from `currentRole` is allowed for `actorRole`. */
export function canChangeRoleOf(
  actorRole: MembershipRole,
  currentRole: MembershipRole,
  nextRole: MembershipRole
): boolean {
  if (PRIVILEGED.includes(currentRole) && !PRIVILEGED.includes(actorRole)) return false;
  return canAssignRole(actorRole, nextRole);
}

export function isPrivilegedRole(role: MembershipRole): boolean {
  return PRIVILEGED.includes(role);
}
