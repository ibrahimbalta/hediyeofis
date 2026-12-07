import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  isSystemAdmin,
  unauthorizedResponse,
} from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();
  if (!isSystemAdmin(user.role)) {
    return forbiddenResponse("Bu panel yalnızca Hediye Ofis sistem yöneticilerine açıktır.");
  }

  const [
    totalUsers,
    totalCompanies,
    totalEvents,
    drawnEvents,
    companies,
    users,
    auditLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.company.count(),
    prisma.event.count(),
    prisma.event.count({ where: { status: { in: ["DRAWN", "COMPLETED"] } } }),
    prisma.company.findMany({
      include: {
        _count: {
          select: { memberships: true, events: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        createdAt: true,
        _count: { select: { memberships: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.auditLog.findMany({
      include: {
        actor: { select: { name: true, email: true } },
        company: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return NextResponse.json({
    stats: {
      totalUsers,
      totalCompanies,
      totalEvents,
      drawnEvents,
    },
    companies,
    users,
    auditLogs,
  });
}
