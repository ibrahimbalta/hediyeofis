import { NextRequest, NextResponse } from "next/server";
import { EventStatus, NotificationType, ParticipantStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyCronRequest } from "@/lib/cron-auth";
import { notifyManyUsers } from "@/lib/notifications";

export async function GET(request: NextRequest) {
  const authError = verifyCronRequest(request);
  if (authError) return authError;

  const now = new Date();
  const in48h = new Date(now.getTime() + 48 * 3_600_000);
  const in3d = new Date(now.getTime() + 72 * 3_600_000);

  let joinRemindersSent = 0;
  let deliveryRemindersSent = 0;

  // 1. Join reminders for OPEN events with joinDeadline within 48h
  const openEvents = await prisma.event.findMany({
    where: {
      status: EventStatus.OPEN,
      joinReminderSentAt: null,
      joinDeadline: { gte: now, lte: in48h },
    },
    include: {
      departments: { select: { departmentId: true } },
      participants: {
        where: { status: ParticipantStatus.JOINED },
        select: { userId: true },
      },
    },
  });

  for (const ev of openEvents) {
    const deptIds = ev.departments.map((d) => d.departmentId);
    const members = await prisma.membership.findMany({
      where: {
        companyId: ev.companyId,
        isActive: true,
        ...(ev.scope === "DEPARTMENTS" && deptIds.length > 0
          ? { departmentId: { in: deptIds } }
          : {}),
      },
      include: { user: { select: { id: true, email: true } } },
    });

    const joinedSet = new Set(ev.participants.map((p) => p.userId));
    const targets = members.filter((m) => !joinedSet.has(m.userId));

    if (targets.length > 0) {
      await notifyManyUsers(
        targets.map((m) => ({
          userId: m.user.id,
          userEmail: m.user.email,
          companyId: ev.companyId,
          eventId: ev.id,
          type: NotificationType.JOIN_REMINDER,
          title: `Katılım Son Günü Yaklaşıyor: ${ev.title}`,
          message: `${ev.title} etkinliğine katılım süresi dolmak üzere. Çekilişte yer almak için hemen katılın!`,
          link: `/etkinlikler/${ev.id}`,
          ctaLabel: "Etkinliğe Katıl",
        }))
      );
      joinRemindersSent += targets.length;
    }

    await prisma.event.update({
      where: { id: ev.id },
      data: { joinReminderSentAt: now },
    });
  }

  // 2. Delivery reminders for DRAWN events with eventDate within 3 days
  const drawnEvents = await prisma.event.findMany({
    where: {
      status: EventStatus.DRAWN,
      deliveryReminderSentAt: null,
      eventDate: { gte: now, lte: in3d },
    },
    include: {
      participants: {
        where: { status: ParticipantStatus.JOINED },
        include: { user: { select: { id: true, email: true } } },
      },
    },
  });

  for (const ev of drawnEvents) {
    if (ev.participants.length > 0) {
      await notifyManyUsers(
        ev.participants.map((p) => ({
          userId: p.user.id,
          userEmail: p.user.email,
          companyId: ev.companyId,
          eventId: ev.id,
          type: NotificationType.GIFT_DELIVERY_REMINDER,
          title: `Hediye Teslim Günü Yaklaşıyor: ${ev.title}`,
          message: `${ev.title} etkinliğinde hediye teslim günü yaklaşıyor! Hediyenizi hazırlayıp teslim etmeyi unutmayın.`,
          link: `/etkinlikler/${ev.id}/sonuc`,
          ctaLabel: "Eşleşmemi Gör",
        }))
      );
      deliveryRemindersSent += ev.participants.length;
    }

    await prisma.event.update({
      where: { id: ev.id },
      data: { deliveryReminderSentAt: now },
    });
  }

  return NextResponse.json({
    ok: true,
    joinRemindersSent,
    deliveryRemindersSent,
  });
}
