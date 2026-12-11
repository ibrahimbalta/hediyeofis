import { prisma } from "@/lib/prisma";

export type CelebrationType = "BIRTHDAY" | "ANNIVERSARY";

export interface CelebrationEntry {
  id: string;
  name: string;
  type: CelebrationType;
  month: number; // 1-12
  day: number; // 1-31
  department?: string;
}

export function daysUntilCelebration(
  month: number,
  day: number,
  fromDate: Date = new Date()
): number {
  const startOfToday = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate()
  );
  let target = new Date(fromDate.getFullYear(), month - 1, day);
  if (target < startOfToday) {
    target = new Date(fromDate.getFullYear() + 1, month - 1, day);
  }
  const diffMs = target.getTime() - startOfToday.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function sortCelebrationsByUpcoming(
  items: CelebrationEntry[],
  fromDate: Date = new Date()
): Array<CelebrationEntry & { daysUntil: number }> {
  return items
    .map((item) => ({
      ...item,
      daysUntil: daysUntilCelebration(item.month, item.day, fromDate),
    }))
    .sort((a, b) => a.daysUntil - b.daysUntil || a.name.localeCompare(b.name));
}

export async function getCompanyCelebrations(
  companyId: string
): Promise<CelebrationEntry[]> {
  const latest = await prisma.auditLog.findFirst({
    where: {
      companyId,
      action: "COMPANY_CELEBRATIONS",
    },
    orderBy: { createdAt: "desc" },
    select: { metadata: true },
  });

  if (!latest?.metadata || typeof latest.metadata !== "object") {
    return [];
  }

  const raw = (latest.metadata as { items?: unknown }).items;
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      id: typeof item.id === "string" ? item.id : "",
      name: typeof item.name === "string" ? item.name : "",
      type: (item.type === "ANNIVERSARY" ? "ANNIVERSARY" : "BIRTHDAY") as CelebrationType,
      month: typeof item.month === "number" ? item.month : 1,
      day: typeof item.day === "number" ? item.day : 1,
      department: typeof item.department === "string" ? item.department : undefined,
    }))
    .filter((item) => item.id && item.name);
}

export async function saveCompanyCelebrations(
  companyId: string,
  actorId: string,
  items: CelebrationEntry[],
  ipAddress?: string
): Promise<CelebrationEntry[]> {
  const cleaned = items.slice(0, 250).map((item) => ({
    id: item.id,
    name: item.name.trim(),
    type: item.type,
    month: Math.min(12, Math.max(1, Math.round(item.month))),
    day: Math.min(31, Math.max(1, Math.round(item.day))),
    ...(item.department?.trim() ? { department: item.department.trim() } : {}),
  }));

  await prisma.auditLog.create({
    data: {
      companyId,
      actorId,
      action: "COMPANY_CELEBRATIONS",
      entityType: "Company",
      entityId: companyId,
      metadata: { items: cleaned },
      ipAddress: ipAddress ?? null,
    },
  });

  return cleaned;
}
