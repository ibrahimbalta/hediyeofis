import { NextRequest, NextResponse } from "next/server";
import {
  EventStatus,
  EventType,
  NotificationType,
  ParticipantStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getPrimaryMembership,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { createEventSchema } from "@/lib/validators";
import { writeAuditLog } from "@/lib/audit";
import { eventModeConfigSchema, saveEventModeConfig } from "@/lib/event-modes";
import { notifyManyUsers } from "@/lib/notifications";
import { broadcastCompanyWebhook } from "@/lib/webhooks";
import { canManageEvent } from "@/modules/rbac/permissions";
import {
  assertFeature,
  assertWithinActiveEventLimit,
  PlanLimitError,
} from "@/modules/billing/plans";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const requestedCompanyId = request.nextUrl.searchParams.get("companyId");
  const typeFilter = request.nextUrl.searchParams.get("type") as EventType | null;
  const statusFilter = request.nextUrl.searchParams.get("status") as EventStatus | null;

  const membership = requestedCompanyId
    ? await verifyCompanyMembership(user.id, requestedCompanyId)
    : await getPrimaryMembership(user.id);

  if (!membership) {
    if (requestedCompanyId) {
      return forbiddenResponse("Bu şirketin etkinliklerine erişim yetkiniz yok.");
    }
    return NextResponse.json({ events: [] });
  }

  const events = await prisma.event.findMany({
    where: {
      companyId: membership.companyId,
      ...(typeFilter ? { type: typeFilter } : {}),
      ...(statusFilter ? { status: statusFilter } : {}),
    },
    include: {
      _count: {
        select: {
          participants: { where: { status: ParticipantStatus.JOINED } },
        },
      },
      departments: {
        include: { department: { select: { id: true, name: true } } },
      },
      participants: {
        where: { userId: user.id },
        select: { status: true, joinedAt: true },
      },
      wishlists: {
        where: { userId: user.id },
        select: { id: true, updatedAt: true },
      },
      assignments: {
        where: { giverId: user.id },
        select: { id: true, revealedAt: true, giftDelivered: true, deliveryStatus: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    companyId: membership.companyId,
    events: events.map((e) => ({
      id: e.id,
      companyId: e.companyId,
      title: e.title,
      description: e.description,
      type: e.type,
      scope: e.scope,
      matchingMode: e.matchingMode,
      avoidRepeats: e.avoidRepeats,
      messagingEnabled: e.messagingEnabled,
      communityEnabled: e.communityEnabled,
      recurrence: e.recurrence,
      departments: e.departments.map((d) => d.department),
      eventDate: e.eventDate,
      drawDate: e.drawDate,
      joinDeadline: e.joinDeadline,
      minBudget: e.minBudget,
      maxBudget: e.maxBudget,
      currency: e.currency,
      status: e.status,
      drawLockedAt: e.drawLockedAt,
      createdAt: e.createdAt,
      joinedCount: e._count.participants,
      myParticipation: e.participants[0]?.status ?? null,
      hasMyWishlist: e.wishlists.length > 0,
      myAssignmentStatus: e.assignments[0]
        ? {
            hasAssignment: true,
            revealedAt: e.assignments[0].revealedAt,
            giftDelivered: e.assignments[0].giftDelivered,
            deliveryStatus: e.assignments[0].deliveryStatus,
          }
        : {
            hasAssignment: false,
            revealedAt: null,
            giftDelivered: false,
            deliveryStatus: null,
          },
    })),
  });
}

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const rl = checkRateLimit(`create-event:${user.id}`, 15, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await request.json();
    const requestedCompanyId = body.companyId as string | undefined;

    const membership = requestedCompanyId
      ? await requireCompanyPermission(user.id, requestedCompanyId, "events.manage")
      : await getPrimaryMembership(user.id);

    if (!membership) {
      return forbiddenResponse("Etkinlik oluşturma yetkiniz bulunmuyor.");
    }

    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Etkinlik bilgileri geçersiz." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const rawModeParsed = body.giftModeConfig
      ? eventModeConfigSchema.safeParse(body.giftModeConfig)
      : {
          success: true as const,
          data: {
            mode: "PEER_DRAW" as const,
            giftOptions: [],
            allowDeliveryNote: true,
            honoreeName: "",
            celebrationNote: "",
          },
        };

    if (!rawModeParsed.success) {
      return NextResponse.json(
        {
          error:
            rawModeParsed.error.issues[0]?.message ??
            "Etkinlik hediyeleşme modeli ayarları geçersiz.",
        },
        { status: 400 }
      );
    }

    const modeConfig = rawModeParsed.data;
    if (modeConfig.mode === "COMPANY_GIFT" && modeConfig.giftOptions.length < 2) {
      return NextResponse.json(
        { error: "Şirketten Çalışana hediye modunda en az 2 hediye seçeneği tanımlamalısınız." },
        { status: 400 }
      );
    }
    if (modeConfig.mode === "TEAM_CELEBRATION" && modeConfig.honoreeName.trim().length < 2) {
      return NextResponse.json(
        { error: "Ekip Kutlaması modunda kutlanan kişinin adını yazmalısınız." },
        { status: 400 }
      );
    }

    const targetDepartments = data.scope === "DEPARTMENTS" ? data.departmentIds : [];

    // RBAC check (handles DEPARTMENT_MANAGER scoping too)
    if (
      !canManageEvent(membership, {
        scope: data.scope,
        departments: targetDepartments.map((departmentId) => ({ departmentId })),
      })
    ) {
      return forbiddenResponse(
        membership.role === "DEPARTMENT_MANAGER"
          ? "Departman yöneticisi yalnızca kendi departmanına özel etkinlik oluşturabilir."
          : "Etkinlik oluşturma yetkiniz bulunmuyor."
      );
    }

    // Plan limits & feature checks
    await assertWithinActiveEventLimit(membership.companyId);
    if (data.scope === "DEPARTMENTS") {
      await assertFeature(membership.companyId, "departments", "Departman Bazlı Etkinlikler");
    }
    if (data.matchingMode !== "ANY") {
      await assertFeature(membership.companyId, "smartRules", "Akıllı Eşleştirme Kuralları");
    }
    if (data.communityEnabled && modeConfig.mode !== "TEAM_CELEBRATION") {
      await assertFeature(membership.companyId, "community", "Surprillo Topluluk");
    }
    if (data.recurrence !== "NONE") {
      await assertFeature(membership.companyId, "recurring", "Tekrarlayan Etkinlikler");
    }

    const eventDate = new Date(data.eventDate);
    const drawDate = new Date(data.drawDate);
    const joinDeadline = new Date(data.joinDeadline);
    if (
      Number.isNaN(eventDate.getTime()) ||
      Number.isNaN(drawDate.getTime()) ||
      Number.isNaN(joinDeadline.getTime())
    ) {
      return NextResponse.json(
        { error: "Lütfen geçerli tarih değerleri girin." },
        { status: 400 }
      );
    }

    // Validate department ownership
    if (targetDepartments.length > 0) {
      const validDepts = await prisma.department.count({
        where: { companyId: membership.companyId, id: { in: targetDepartments } },
      });
      if (validDepts !== targetDepartments.length) {
        return NextResponse.json(
          { error: "Seçilen departmanlardan bazıları bu şirkete ait değil." },
          { status: 400 }
        );
      }
    }

    // Scope-filtered company members
    const members = await prisma.membership.findMany({
      where: {
        companyId: membership.companyId,
        isActive: true,
        ...(data.scope === "DEPARTMENTS"
          ? { departmentId: { in: targetDepartments } }
          : {}),
      },
      include: { user: { select: { id: true, email: true, name: true } } },
    });

    const participantUserIds = data.autoEnrollAll
      ? members.map((m) => m.userId)
      : members.some((m) => m.userId === user.id)
        ? [user.id]
        : [];

    const event = await prisma.event.create({
      data: {
        companyId: membership.companyId,
        createdById: user.id,
        title: data.title,
        description: data.description || null,
        type: data.type,
        scope: data.scope,
        matchingMode: data.matchingMode,
        avoidRepeats: data.avoidRepeats,
        messagingEnabled: data.messagingEnabled,
        communityEnabled:
          modeConfig.mode === "TEAM_CELEBRATION" ? true : data.communityEnabled,
        recurrence: data.recurrence,
        eventDate,
        drawDate,
        joinDeadline,
        minBudget: data.minBudget,
        maxBudget: data.maxBudget,
        currency: data.currency || "TRY",
        status: EventStatus.OPEN,
        ...(targetDepartments.length > 0
          ? {
              departments: {
                createMany: {
                  data: targetDepartments.map((departmentId) => ({ departmentId })),
                },
              },
            }
          : {}),
        ...(participantUserIds.length > 0
          ? {
              participants: {
                createMany: {
                  data: participantUserIds.map((uid) => ({
                    userId: uid,
                    status: ParticipantStatus.JOINED,
                  })),
                },
              },
            }
          : {}),
      },
    });

    if (modeConfig.mode !== "PEER_DRAW") {
      await saveEventModeConfig(membership.companyId, event.id, user.id, modeConfig);
    }

    await writeAuditLog({
      companyId: membership.companyId,
      actorId: user.id,
      action: "EVENT_CREATED",
      entityType: "Event",
      entityId: event.id,
      metadata: {
        title: event.title,
        type: event.type,
        giftMode: modeConfig.mode,
        scope: event.scope,
        minBudget: event.minBudget,
        maxBudget: event.maxBudget,
      },
      ipAddress: getClientIp(request),
    });

    const notifMessage =
      modeConfig.mode === "COMPANY_GIFT"
        ? `${event.title} başladı! Şirketinizden size özel hediye seçenekleri hazır — zarfınızı açıp beğendiğiniz hediyeyi seçin.`
        : modeConfig.mode === "TEAM_CELEBRATION"
          ? `${modeConfig.honoreeName} için ekip kutlaması başladı! Ortak tebrik panosuna mesajınızı bırakın.`
          : `${event.title} etkinliği oluşturuldu! Bütçe: ${event.minBudget}-${event.maxBudget} TL. Katılımınızı onaylayıp hediye tercihlerinizi ekleyebilirsiniz.`;

    const notifCta =
      modeConfig.mode === "COMPANY_GIFT"
        ? "Hediyeni Seç"
        : modeConfig.mode === "TEAM_CELEBRATION"
          ? "Tebrik Notu Bırak"
          : "Etkinliği İncele";

    await notifyManyUsers(
      members.map((m) => ({
        userId: m.user.id,
        userEmail: m.user.email,
        companyId: membership.companyId,
        eventId: event.id,
        type: NotificationType.NEW_EVENT,
        title: `Yeni Etkinlik: ${event.title}`,
        message: notifMessage,
        link: `/etkinlikler/${event.id}`,
        ctaLabel: notifCta,
      }))
    );

    await broadcastCompanyWebhook(membership.companyId, "new_event", {
      title: `Yeni Etkinlik: ${event.title}`,
      message: notifMessage,
      ctaLabel: notifCta,
      path: `/etkinlikler/${event.id}`,
      meta: [
        { label: "Bütçe", value: `${event.minBudget} – ${event.maxBudget} ${event.currency}` },
        { label: "Katılımcı", value: `${participantUserIds.length} kişi` },
      ],
    });

    return NextResponse.json(
      { event, message: "Etkinlik başarıyla oluşturuldu." },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("[Create Event Error]", error);
    return NextResponse.json(
      { error: "Etkinlik oluşturulurken bir hata oluştu." },
      { status: 500 }
    );
  }
}
