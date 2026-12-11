import { EventStatus, NotificationType, ParticipantStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { notifyManyUsers } from "@/lib/notifications";
import { broadcastCompanyWebhook } from "@/lib/webhooks";
import { canManageEvent } from "@/modules/rbac/permissions";
import { DrawAlgorithmError, generateSecretDraw } from "./algorithm";

export class DrawServiceError extends Error {
  constructor(
    public readonly code:
      | "EVENT_NOT_FOUND"
      | "FORBIDDEN"
      | "ALREADY_DRAWN"
      | "INSUFFICIENT_PARTICIPANTS"
      | "NO_VALID_MATCHING",
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "DrawServiceError";
  }
}

// Fast-path in-process lock to immediately reject simultaneous draw calls on the same event
// (works together with the atomic database lock inside prisma.$transaction for multi-instance safety).
const inFlightDraws = new Set<string>();

export async function executeEventDraw(params: {
  eventId: string;
  actorId: string;
  ipAddress?: string;
  skipNotifications?: boolean;
}) {
  const { eventId, actorId, ipAddress, skipNotifications } = params;

  if (inFlightDraws.has(eventId)) {
    throw new DrawServiceError(
      "ALREADY_DRAWN",
      409,
      "Bu etkinlik için çekiliş eşzamanlı olarak zaten başlatıldı."
    );
  }

  inFlightDraws.add(eventId);
  try {
    return await executeEventDrawInternal({
      eventId,
      actorId,
      ipAddress,
      skipNotifications,
    });
  } finally {
    inFlightDraws.delete(eventId);
  }
}

async function executeEventDrawInternal(params: {
  eventId: string;
  actorId: string;
  ipAddress?: string;
  skipNotifications?: boolean;
}) {
  const { eventId, actorId, ipAddress, skipNotifications } = params;

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      participants: {
        where: { status: ParticipantStatus.JOINED },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      exclusions: true,
      departments: { select: { departmentId: true } },
    },
  });

  if (!event) {
    throw new DrawServiceError("EVENT_NOT_FOUND", 404, "Etkinlik bulunamadı.");
  }

  // Strict company-level permission check (RBAC)
  const membership = await prisma.membership.findUnique({
    where: {
      userId_companyId: { userId: actorId, companyId: event.companyId },
    },
  });

  if (!membership || !membership.isActive || !canManageEvent(membership, event)) {
    throw new DrawServiceError(
      "FORBIDDEN",
      403,
      "Çekiliş başlatma yetkiniz bulunmuyor."
    );
  }

  if (event.status === EventStatus.DRAWN || event.status === EventStatus.COMPLETED || event.drawLockedAt) {
    throw new DrawServiceError(
      "ALREADY_DRAWN",
      409,
      "Bu etkinlik için çekiliş daha önce tamamlanmış. Sonuçlar değiştirilemez."
    );
  }

  const participantIds = event.participants.map((p) => p.userId);
  if (participantIds.length < 2) {
    throw new DrawServiceError(
      "INSUFFICIENT_PARTICIPANTS",
      400,
      "Çekiliş başlatabilmek için etkinliğe en az 2 çalışan katılmış olmalıdır."
    );
  }

  // Load previous assignments from other events in the SAME company to avoid repeats
  const previousAssignments = event.avoidRepeats
    ? await prisma.assignment.findMany({
        where: {
          event: {
            companyId: event.companyId,
            id: { not: event.id },
          },
        },
        select: {
          giverId: true,
          receiverId: true,
        },
      })
    : [];

  // Department groups for rule-based matching (same company only)
  const memberDepartments = await prisma.membership.findMany({
    where: { companyId: event.companyId, userId: { in: participantIds } },
    select: { userId: true, departmentId: true },
  });
  const groups: Record<string, string | null> = {};
  for (const m of memberDepartments) groups[m.userId] = m.departmentId;

  let drawResult;
  try {
    drawResult = generateSecretDraw({
      participantIds,
      exclusions: event.exclusions.map((e) => ({
        giverId: e.giverId,
        receiverId: e.excludedReceiverId,
      })),
      previousAssignments,
      groups,
      matchingMode: event.matchingMode,
      avoidRepeats: event.avoidRepeats,
    });
  } catch (err) {
    if (err instanceof DrawAlgorithmError) {
      throw new DrawServiceError(
        err.code === "INSUFFICIENT_PARTICIPANTS"
          ? "INSUFFICIENT_PARTICIPANTS"
          : "NO_VALID_MATCHING",
        400,
        err.message
      );
    }
    throw err;
  }

  // Atomic lock + insert inside a single transaction to prevent concurrent/duplicate draws
  await prisma.$transaction(async (tx) => {
    const locked = await tx.event.updateMany({
      where: {
        id: event.id,
        companyId: event.companyId,
        status: { in: [EventStatus.DRAFT, EventStatus.OPEN] },
        drawLockedAt: null,
      },
      data: {
        status: EventStatus.DRAWN,
        drawLockedAt: new Date(),
      },
    });

    if (locked.count === 0) {
      throw new DrawServiceError(
        "ALREADY_DRAWN",
        409,
        "Bu etkinlik için çekiliş eşzamanlı olarak zaten başlatıldı veya tamamlandı."
      );
    }

    await tx.assignment.createMany({
      data: drawResult.assignments.map((pair) => ({
        eventId: event.id,
        giverId: pair.giverId,
        receiverId: pair.receiverId,
      })),
    });
  });

  await writeAuditLog({
    companyId: event.companyId,
    actorId,
    action: "EVENT_DRAW_COMPLETED",
    entityType: "Event",
    entityId: event.id,
    metadata: {
      participantCount: participantIds.length,
      avoidedAllRepeats: drawResult.avoidedAllRepeats,
      repeatedCount: drawResult.repeatedCount,
      ruleViolations: drawResult.ruleViolations,
      strategy: drawResult.strategy,
    },
    ipAddress,
  });

  if (!skipNotifications) {
    await notifyManyUsers(
      event.participants.map((p) => ({
        userId: p.user.id,
        userEmail: p.user.email,
        companyId: event.companyId,
        eventId: event.id,
        type: NotificationType.DRAW_COMPLETED,
        title: `${event.title} çekilişi tamamlandı!`,
        message: `Senin için küçük bir sürprizimiz var! ${event.title} etkinliğinde hediye alacağın kişi belirlendi. Gizemli zarfını açmak için hemen tıkla.`,
        link: `/etkinlikler/${event.id}/zarf`,
        ctaLabel: "Gizemli Zarfı Aç",
      }))
    );

    await broadcastCompanyWebhook(event.companyId, "draw", {
      title: `${event.title} Çekilişi Tamamlandı!`,
      message:
        "Kriptografik gizli çekiliş tamamlandı! Eşleşmeler yalnızca kendi hesabınızda görünür — altın mühürlü Gizemli Zarfınızı açmak için tıklayın.",
      ctaLabel: "Gizemli Zarfı Aç",
      path: `/etkinlikler/${event.id}/zarf`,
      meta: [
        { label: "Katılımcı", value: `${participantIds.length} kişi` },
        { label: "Gizlilik", value: "Zero-Knowledge" },
      ],
    });
  }

  return {
    eventId: event.id,
    participantCount: participantIds.length,
    avoidedAllRepeats: drawResult.avoidedAllRepeats,
    repeatedCount: drawResult.repeatedCount,
  };
}

/**
 * Returns ONLY the authenticated user's own secret assignment for an event,
 * plus the assigned receiver's wishlist for that event.
 * Enforces strict company isolation and prevents admins or other users
 * from viewing anyone else's match.
 */
export async function getUserSecretAssignment(eventId: string, userId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: {
      id: true,
      companyId: true,
      title: true,
      description: true,
      eventDate: true,
      drawDate: true,
      minBudget: true,
      maxBudget: true,
      currency: true,
      status: true,
    },
  });

  if (!event) {
    throw new DrawServiceError("EVENT_NOT_FOUND", 404, "Etkinlik bulunamadı.");
  }

  const membership = await prisma.membership.findUnique({
    where: {
      userId_companyId: { userId, companyId: event.companyId },
    },
  });

  if (!membership || !membership.isActive) {
    throw new DrawServiceError(
      "FORBIDDEN",
      403,
      "Başka bir şirketin etkinlik sonuçlarına erişemezsiniz."
    );
  }

  const assignment = await prisma.assignment.findUnique({
    where: {
      eventId_giverId: {
        eventId: event.id,
        giverId: userId,
      },
    },
    include: {
      receiver: {
        select: {
          id: true,
          name: true,
          department: true,
          jobTitle: true,
        },
      },
    },
  });

  if (!assignment) {
    return {
      event,
      assignment: null,
      receiverWishlist: null,
    };
  }

  const receiverWishlist = await prisma.wishlist.findUnique({
    where: {
      eventId_userId: {
        eventId: event.id,
        userId: assignment.receiverId,
      },
    },
    select: {
      hobbies: true,
      interests: true,
      favoriteColors: true,
      desiredGifts: true,
      dislikedGifts: true,
      giftNote: true,
      updatedAt: true,
    },
  });

  return {
    event,
    assignment: {
      id: assignment.id,
      revealedAt: assignment.revealedAt,
      giftDelivered: assignment.giftDelivered,
      giftDeliveredAt: assignment.giftDeliveredAt,
      deliveryStatus: assignment.deliveryStatus,
      giftNote: assignment.giftNote,
      receiver: assignment.receiver,
    },
    receiverWishlist,
  };
}
