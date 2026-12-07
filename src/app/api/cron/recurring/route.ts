import { NextRequest, NextResponse } from "next/server";
import {
  EventStatus,
  NotificationType,
  ParticipantStatus,
  RecurrenceRule,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyCronRequest } from "@/lib/cron-auth";
import { writeAuditLog } from "@/lib/audit";
import { notifyManyUsers } from "@/lib/notifications";
import { assertWithinActiveEventLimit, PlanLimitError } from "@/modules/billing/plans";

function shiftDate(d: Date, rule: RecurrenceRule): Date {
  const next = new Date(d);
  if (rule === RecurrenceRule.MONTHLY) next.setMonth(next.getMonth() + 1);
  if (rule === RecurrenceRule.YEARLY) next.setFullYear(next.getFullYear() + 1);
  return next;
}

export async function GET(request: NextRequest) {
  const authError = verifyCronRequest(request);
  if (authError) return authError;

  const candidates = await prisma.event.findMany({
    where: {
      status: EventStatus.COMPLETED,
      recurrence: { in: [RecurrenceRule.MONTHLY, RecurrenceRule.YEARLY] },
      nextOccurrenceCreatedAt: null,
    },
    include: {
      departments: { select: { departmentId: true } },
    },
  });

  let createdCount = 0;
  let skippedForPlan = 0;

  for (const ev of candidates) {
    try {
      await assertWithinActiveEventLimit(ev.companyId);
    } catch (err) {
      if (err instanceof PlanLimitError) {
        skippedForPlan++;
        await writeAuditLog({
          companyId: ev.companyId,
          action: "RECURRING_EVENT_SKIPPED_PLAN_LIMIT",
          entityType: "Event",
          entityId: ev.id,
        });
        continue;
      }
      throw err;
    }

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

    const nextEvent = await prisma.$transaction(async (tx) => {
      // Atomic idempotency guard
      const claimed = await tx.event.updateMany({
        where: { id: ev.id, nextOccurrenceCreatedAt: null },
        data: { nextOccurrenceCreatedAt: new Date() },
      });
      if (claimed.count === 0) return null;

      return tx.event.create({
        data: {
          companyId: ev.companyId,
          createdById: ev.createdById,
          title: ev.title,
          description: ev.description,
          type: ev.type,
          scope: ev.scope,
          matchingMode: ev.matchingMode,
          avoidRepeats: ev.avoidRepeats,
          messagingEnabled: ev.messagingEnabled,
          communityEnabled: ev.communityEnabled,
          recurrence: ev.recurrence,
          seriesId: ev.seriesId ?? ev.id,
          parentEventId: ev.id,
          joinDeadline: shiftDate(ev.joinDeadline, ev.recurrence),
          drawDate: shiftDate(ev.drawDate, ev.recurrence),
          eventDate: shiftDate(ev.eventDate, ev.recurrence),
          minBudget: ev.minBudget,
          maxBudget: ev.maxBudget,
          currency: ev.currency,
          status: EventStatus.OPEN,
          ...(deptIds.length > 0
            ? {
                departments: {
                  createMany: { data: deptIds.map((departmentId) => ({ departmentId })) },
                },
              }
            : {}),
          ...(members.length > 0
            ? {
                participants: {
                  createMany: {
                    data: members.map((m) => ({
                      userId: m.userId,
                      status: ParticipantStatus.JOINED,
                    })),
                  },
                },
              }
            : {}),
        },
      });
    });

    if (nextEvent) {
      createdCount++;
      await notifyManyUsers(
        members.map((m) => ({
          userId: m.user.id,
          userEmail: m.user.email,
          companyId: ev.companyId,
          eventId: nextEvent.id,
          type: NotificationType.NEW_EVENT,
          title: `Tekrarlayan Etkinlik Başladı: ${nextEvent.title}`,
          message: `${nextEvent.title} etkinliğinin yeni dönemi açıldı! Tercihlerinizi güncelleyebilirsiniz.`,
          link: `/etkinlikler/${nextEvent.id}`,
          ctaLabel: "Etkinliği Gör",
        }))
      );
    }
  }

  return NextResponse.json({
    ok: true,
    createdCount,
    skippedForPlan,
  });
}
