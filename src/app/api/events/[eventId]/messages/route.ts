import { NextRequest, NextResponse } from "next/server";
import { EventStatus, MessageDirection, NotificationType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { notifyUser } from "@/lib/notifications";

const messageSchema = z.object({
  role: z.enum(["giver", "receiver"]),
  body: z
    .string()
    .trim()
    .min(1, "Mesaj boş olamaz.")
    .max(500, "Mesaj en fazla 500 karakter olabilir."),
});

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const roleParam = request.nextUrl.searchParams.get("role");
  if (roleParam !== "giver" && roleParam !== "receiver") {
    return NextResponse.json({ error: "Geçersiz role parametresi." }, { status: 400 });
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, companyId: true, status: true, messagingEnabled: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  const assignment =
    roleParam === "giver"
      ? await prisma.assignment.findUnique({
          where: { eventId_giverId: { eventId: event.id, giverId: user.id } },
          select: { id: true },
        })
      : await prisma.assignment.findUnique({
          where: { eventId_receiverId: { eventId: event.id, receiverId: user.id } },
          select: { id: true },
        });

  if (!assignment) {
    return NextResponse.json({
      messages: [],
      messagingEnabled: event.messagingEnabled,
      closed: event.status !== EventStatus.DRAWN,
    });
  }

  const incomingDirection: MessageDirection =
    roleParam === "giver"
      ? MessageDirection.RECEIVER_TO_GIVER
      : MessageDirection.GIVER_TO_RECEIVER;

  // Mark incoming messages as read
  await prisma.anonMessage.updateMany({
    where: {
      assignmentId: assignment.id,
      direction: incomingDirection,
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  const rows = await prisma.anonMessage.findMany({
    where: { assignmentId: assignment.id },
    orderBy: { createdAt: "asc" },
    select: { id: true, direction: true, body: true, createdAt: true },
  });

  const myDirection: MessageDirection =
    roleParam === "giver"
      ? MessageDirection.GIVER_TO_RECEIVER
      : MessageDirection.RECEIVER_TO_GIVER;

  // Strictly omit all user IDs and names so giver identity is never leaked!
  return NextResponse.json({
    messagingEnabled: event.messagingEnabled,
    closed: event.status !== EventStatus.DRAWN,
    messages: rows.map((m) => ({
      id: m.id,
      direction: m.direction,
      body: m.body,
      createdAt: m.createdAt,
      mine: m.direction === myDirection,
    })),
  });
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
    select: { id: true, companyId: true, title: true, status: true, messagingEnabled: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  if (!event.messagingEnabled) {
    return NextResponse.json(
      { error: "Bu etkinlikte anonim mesajlaşma kapalı." },
      { status: 403 }
    );
  }

  if (event.status !== EventStatus.DRAWN) {
    return NextResponse.json(
      { error: "Mesajlaşma kapandı. Yalnızca çekilişi aktif etkinliklerde mesaj gönderilebilir." },
      { status: 409 }
    );
  }

  // Rate limits: 5/min + 30/day per user per event
  const rlMin = checkRateLimit(`msg:min:${event.id}:${user.id}`, 5, 60_000);
  if (!rlMin.allowed) return rateLimitResponse(rlMin.resetAt);
  const rlDay = checkRateLimit(`msg:day:${event.id}:${user.id}`, 30, 86_400_000);
  if (!rlDay.allowed) return rateLimitResponse(rlDay.resetAt);

  const bodyJson = await request.json();
  const parsed = messageSchema.safeParse(bodyJson);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Mesaj geçersiz." },
      { status: 400 }
    );
  }

  const { role, body } = parsed.data;
  const assignment =
    role === "giver"
      ? await prisma.assignment.findUnique({
          where: { eventId_giverId: { eventId: event.id, giverId: user.id } },
          select: { id: true, giverId: true, receiverId: true },
        })
      : await prisma.assignment.findUnique({
          where: { eventId_receiverId: { eventId: event.id, receiverId: user.id } },
          select: { id: true, giverId: true, receiverId: true },
        });

  if (!assignment) {
    return forbiddenResponse("Bu etkinlikte ilgili eşleşme bulunamadı.");
  }

  const direction: MessageDirection =
    role === "giver"
      ? MessageDirection.GIVER_TO_RECEIVER
      : MessageDirection.RECEIVER_TO_GIVER;

  const created = await prisma.anonMessage.create({
    data: {
      eventId: event.id,
      assignmentId: assignment.id,
      direction,
      body,
    },
    select: { id: true, direction: true, body: true, createdAt: true },
  });

  // Notify counterpart with generic message (NEVER include sender name or body!)
  const targetUserId = role === "giver" ? assignment.receiverId : assignment.giverId;
  await notifyUser({
    userId: targetUserId,
    companyId: event.companyId,
    eventId: event.id,
    type: NotificationType.NEW_MESSAGE,
    title: "Gizli hediye arkadaşından yeni bir mesaj var",
    message: `${event.title} etkinliğinde gizli hediye arkadaşından yeni bir anonim mesaj aldın.`,
    link: `/etkinlikler/${event.id}/mesajlar`,
    ctaLabel: "Mesajı Görüntüle",
  });

  return NextResponse.json(
    {
      message: {
        id: created.id,
        direction: created.direction,
        body: created.body,
        createdAt: created.createdAt,
        mine: true,
      },
    },
    { status: 201 }
  );
}
