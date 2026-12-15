import { NextRequest, NextResponse } from "next/server";
import { EventStatus, ParticipantStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireEventManager,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";
import { getEventModeConfig } from "@/lib/event-modes";
import { canManageEvent } from "@/modules/rbac/permissions";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      company: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      departments: {
        include: { department: { select: { id: true, name: true } } },
      },
      participants: {
        include: {
          user: {
            select: { id: true, name: true, email: true, department: true, jobTitle: true },
          },
        },
        orderBy: { joinedAt: "asc" },
      },
      wishlists: {
        select: { userId: true },
      },
      exclusions: {
        include: {
          giver: { select: { id: true, name: true } },
          excludedReceiver: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) {
    return forbiddenResponse("Başka bir şirketin etkinliğini görüntüleyemezsiniz.");
  }

  const isManager = canManageEvent(membership, event);
  const deptIds = event.departments.map((d) => d.departmentId);

  // Aggregate-only stats for drawn events (NEVER expose pairs!)
  const [
    revealedCount,
    deliveredCount,
    myAssignment,
    myReceivedAssignment,
    totalScopedMembers,
    deliveryGrouped,
    modeConfig,
  ] = await Promise.all([
    prisma.assignment.count({
      where: { eventId: event.id, revealedAt: { not: null } },
    }),
    prisma.assignment.count({
      where: { eventId: event.id, giftDelivered: true },
    }),
    prisma.assignment.findUnique({
      where: { eventId_giverId: { eventId: event.id, giverId: user.id } },
      select: { id: true, revealedAt: true, giftDelivered: true, deliveryStatus: true },
    }),
    prisma.assignment.findUnique({
      where: { eventId_receiverId: { eventId: event.id, receiverId: user.id } },
      select: {
        receivedAt: true,
        notReceivedReportedAt: true,
        deliveryStatus: true,
      },
    }),
    prisma.membership.count({
      where: {
        companyId: event.companyId,
        isActive: true,
        ...(event.scope === "DEPARTMENTS" && deptIds.length > 0
          ? { departmentId: { in: deptIds } }
          : {}),
      },
    }),
    isManager
      ? prisma.assignment.groupBy({
          by: ["deliveryStatus"],
          where: { eventId: event.id },
          _count: { _all: true },
        })
      : Promise.resolve([]),
    getEventModeConfig(event.companyId, event.id),
  ]);

  const deliveryCounts: Record<string, number> = {
    PREPARING: 0,
    PURCHASED: 0,
    WRAPPED: 0,
    DELIVERED: 0,
    NOT_RECEIVED: 0,
  };
  for (const row of deliveryGrouped) {
    deliveryCounts[row.deliveryStatus] = row._count._all;
  }

  const wishlistUserIds = new Set(event.wishlists.map((w) => w.userId));
  const joinedParticipants = event.participants.filter(
    (p) => p.status === ParticipantStatus.JOINED
  );

  return NextResponse.json({
    event: {
      id: event.id,
      companyId: event.companyId,
      companyName: event.company.name,
      title: event.title,
      description: event.description,
      type: event.type,
      scope: event.scope,
      matchingMode: event.matchingMode,
      avoidRepeats: event.avoidRepeats,
      messagingEnabled: event.messagingEnabled,
      communityEnabled: event.communityEnabled,
      recurrence: event.recurrence,
      departments: event.departments.map((d) => d.department),
      eventDate: event.eventDate,
      drawDate: event.drawDate,
      joinDeadline: event.joinDeadline,
      minBudget: event.minBudget,
      maxBudget: event.maxBudget,
      currency: event.currency,
      status: event.status,
      drawLockedAt: event.drawLockedAt,
      createdBy: event.createdBy,
      createdAt: event.createdAt,
    },
    isAdmin: isManager,
    modeConfig,
    stats: {
      totalCompanyMembers: totalScopedMembers,
      joinedCount: joinedParticipants.length,
      notJoinedCount: Math.max(0, totalScopedMembers - joinedParticipants.length),
      wishlistCount: wishlistUserIds.size,
      revealedCount,
      deliveredCount,
      ...(isManager ? { deliveryCounts } : {}),
    },
    myStatus: {
      participation:
        event.participants.find((p) => p.userId === user.id)?.status ?? null,
      hasWishlist: wishlistUserIds.has(user.id),
      hasAssignment: Boolean(myAssignment),
      revealedAt: myAssignment?.revealedAt ?? null,
      giftDelivered: myAssignment?.giftDelivered ?? false,
      deliveryStatus: myAssignment?.deliveryStatus ?? null,
      hasIncomingAssignment: Boolean(myReceivedAssignment),
      receivedAt: myReceivedAssignment?.receivedAt ?? null,
      notReceivedReportedAt: myReceivedAssignment?.notReceivedReportedAt ?? null,
    },
    participants: event.participants.map((p) => ({
      userId: p.userId,
      name: p.user.name,
      email: isManager ? p.user.email : undefined,
      department: p.user.department,
      jobTitle: p.user.jobTitle,
      status: p.status,
      hasWishlist: wishlistUserIds.has(p.userId),
      joinedAt: p.joinedAt,
    })),
    exclusions: isManager ? event.exclusions : [],
  });
}

export async function PATCH(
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

  const manager = await requireEventManager(user.id, event);
  if (!manager) return forbiddenResponse();

  const body = await request.json();
  const nextStatus = body.status as EventStatus | undefined;

  if (
    event.status === EventStatus.DRAWN &&
    nextStatus &&
    nextStatus !== EventStatus.COMPLETED
  ) {
    return NextResponse.json(
      { error: "Çekilişi tamamlanmış bir etkinlik yalnızca 'Tamamlandı' durumuna alınabilir." },
      { status: 400 }
    );
  }

  const updated = await prisma.event.update({
    where: { id: event.id },
    data: {
      ...(nextStatus ? { status: nextStatus } : {}),
      ...(body.title ? { title: String(body.title).trim() } : {}),
      ...(body.description !== undefined
        ? { description: body.description ? String(body.description).trim() : null }
        : {}),
    },
  });

  await writeAuditLog({
    companyId: event.companyId,
    actorId: user.id,
    action: "EVENT_UPDATED",
    entityType: "Event",
    entityId: event.id,
    metadata: { status: updated.status },
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ event: updated });
}
