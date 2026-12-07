import { NextRequest, NextResponse } from "next/server";
import { NotificationType, ParticipantStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireEventManager,
  unauthorizedResponse,
} from "@/lib/session";
import { csrfErrorResponse, verifyCsrfOrigin } from "@/lib/security";
import { notifyManyUsers } from "@/lib/notifications";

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

  const body = await request.json();
  const type = body.type as "JOIN_REMINDER" | "GIFT_DELIVERY_REMINDER";

  if (type === "JOIN_REMINDER") {
    const [members, joined] = await Promise.all([
      prisma.membership.findMany({
        where: { companyId: event.companyId, isActive: true },
        include: { user: { select: { id: true, email: true } } },
      }),
      prisma.participant.findMany({
        where: { eventId: event.id, status: ParticipantStatus.JOINED },
        select: { userId: true },
      }),
    ]);

    const joinedSet = new Set(joined.map((p) => p.userId));
    const targets = members.filter((m) => !joinedSet.has(m.userId));

    await notifyManyUsers(
      targets.map((m) => ({
        userId: m.user.id,
        userEmail: m.user.email,
        companyId: event.companyId,
        eventId: event.id,
        type: NotificationType.JOIN_REMINDER,
        title: `Katılım Hatırlatması: ${event.title}`,
        message: `${event.title} etkinliğine katılım süresi yaklaşıyor. Çekilişte yer almak için hemen katılımınızı onaylayın!`,
        link: `/etkinlikler/${event.id}`,
        ctaLabel: "Etkinliğe Katıl",
      }))
    );

    return NextResponse.json({
      sentCount: targets.length,
      message: `${targets.length} çalışana katılım hatırlatması gönderildi.`,
    });
  }

  // GIFT_DELIVERY_REMINDER
  const participants = await prisma.participant.findMany({
    where: { eventId: event.id, status: ParticipantStatus.JOINED },
    include: { user: { select: { id: true, email: true } } },
  });

  await notifyManyUsers(
    participants.map((p) => ({
      userId: p.user.id,
      userEmail: p.user.email,
      companyId: event.companyId,
      eventId: event.id,
      type: NotificationType.GIFT_DELIVERY_REMINDER,
      title: `Hediye Teslim Tarihi Yaklaşıyor: ${event.title}`,
      message: `${event.title} hediyeleşme günü yaklaşıyor! Hediyenizi hazırlayıp teslim etmeyi unutmayın.`,
      link: `/etkinlikler/${event.id}/sonuc`,
      ctaLabel: "Eşleşmemi Görüntüle",
    }))
  );

  return NextResponse.json({
    sentCount: participants.length,
    message: `${participants.length} katılımcıya hediye teslim hatırlatması gönderildi.`,
  });
}
