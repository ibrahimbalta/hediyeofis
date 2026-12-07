import { NextRequest, NextResponse } from "next/server";
import { EventStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireEventManager,
  unauthorizedResponse,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { exclusionSchema } from "@/lib/validators";
import { writeAuditLog } from "@/lib/audit";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { departments: { select: { departmentId: true } } },
  });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const admin = await requireEventManager(user.id, event);
  if (!admin) return forbiddenResponse();

  const exclusions = await prisma.exclusion.findMany({
    where: { eventId },
    include: {
      giver: { select: { id: true, name: true } },
      excludedReceiver: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ exclusions });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { departments: { select: { departmentId: true } } },
  });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const admin = await requireEventManager(user.id, event);
  if (!admin) return forbiddenResponse();

  if (event.status === EventStatus.DRAWN || event.status === EventStatus.COMPLETED) {
    return NextResponse.json(
      { error: "Çekiliş tamamlandıktan sonra yasaklı eşleşme eklenemez." },
      { status: 409 }
    );
  }

  const body = await request.json();
  const parsed = exclusionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Yasaklı eşleşme bilgisi geçersiz." },
      { status: 400 }
    );
  }

  const { giverId, excludedReceiverId, reason } = parsed.data;

  // Ensure both users belong to the same company
  const validMembers = await prisma.membership.count({
    where: {
      companyId: event.companyId,
      isActive: true,
      userId: { in: [giverId, excludedReceiverId] },
    },
  });
  if (validMembers < 2) {
    return NextResponse.json(
      { error: "Seçilen kullanıcılar bu şirketin aktif üyeleri olmalıdır." },
      { status: 400 }
    );
  }

  const exclusion = await prisma.exclusion.upsert({
    where: {
      eventId_giverId_excludedReceiverId: {
        eventId,
        giverId,
        excludedReceiverId,
      },
    },
    create: {
      eventId,
      giverId,
      excludedReceiverId,
      reason: reason || null,
    },
    update: { reason: reason || null },
    include: {
      giver: { select: { id: true, name: true } },
      excludedReceiver: { select: { id: true, name: true } },
    },
  });

  await writeAuditLog({
    companyId: event.companyId,
    actorId: user.id,
    action: "EXCLUSION_ADDED",
    entityType: "Exclusion",
    entityId: exclusion.id,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ exclusion }, { status: 201 });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { departments: { select: { departmentId: true } } },
  });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const admin = await requireEventManager(user.id, event);
  if (!admin) return forbiddenResponse();

  const exclusionId = request.nextUrl.searchParams.get("exclusionId");
  if (!exclusionId) {
    return NextResponse.json({ error: "exclusionId gereklidir." }, { status: 400 });
  }

  await prisma.exclusion.deleteMany({
    where: { id: exclusionId, eventId },
  });

  return NextResponse.json({ message: "Yasaklı eşleşme kaldırıldı." });
}
