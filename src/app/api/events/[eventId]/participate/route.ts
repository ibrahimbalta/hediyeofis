import { NextRequest, NextResponse } from "next/server";
import { EventStatus, ParticipantStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  if (event.status !== EventStatus.OPEN && event.status !== EventStatus.DRAFT) {
    return NextResponse.json(
      { error: "Çekilişi yapılmış veya kapanmış bir etkinlikte katılım durumu değiştirilemez." },
      { status: 409 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const status: ParticipantStatus =
    body.status === "DECLINED" ? ParticipantStatus.DECLINED : ParticipantStatus.JOINED;

  const participant = await prisma.participant.upsert({
    where: { eventId_userId: { eventId: event.id, userId: user.id } },
    create: {
      eventId: event.id,
      userId: user.id,
      status,
    },
    update: { status },
  });

  await writeAuditLog({
    companyId: event.companyId,
    actorId: user.id,
    action: status === ParticipantStatus.JOINED ? "EVENT_JOINED" : "EVENT_DECLINED",
    entityType: "Event",
    entityId: event.id,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({
    participant,
    message:
      status === ParticipantStatus.JOINED
        ? "Etkinliğe başarıyla katıldınız!"
        : "Etkinlik katılımınız iptal edildi.",
  });
}
