import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorizedResponse } from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { assignmentUpdateSchema } from "@/lib/validators";
import { DrawServiceError, getUserSecretAssignment } from "@/modules/draw/service";
import { writeAuditLog } from "@/lib/audit";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;

  try {
    const data = await getUserSecretAssignment(eventId, user.id);
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof DrawServiceError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    console.error("[Get My Assignment Error]", error);
    return NextResponse.json(
      { error: "Eşleşme bilgisi alınırken bir hata oluştu." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const body = await request.json();
  const parsed = assignmentUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz veri." },
      { status: 400 }
    );
  }

  const existing = await prisma.assignment.findUnique({
    where: {
      eventId_giverId: {
        eventId,
        giverId: user.id,
      },
    },
    include: { event: { select: { companyId: true } } },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Bu etkinlikte size ait bir çekiliş eşleşmesi bulunamadı." },
      { status: 404 }
    );
  }

  const nextDeliveryStatus =
    parsed.data.deliveryStatus ??
    (parsed.data.giftDelivered === true
      ? "DELIVERED"
      : parsed.data.giftDelivered === false
        ? "PREPARING"
        : undefined);
  const nextDeliveredBool =
    nextDeliveryStatus !== undefined
      ? nextDeliveryStatus === "DELIVERED"
      : parsed.data.giftDelivered;

  const updated = await prisma.assignment.update({
    where: { id: existing.id },
    data: {
      ...(parsed.data.markRevealed && !existing.revealedAt
        ? { revealedAt: new Date() }
        : {}),
      ...(parsed.data.giftNote !== undefined ? { giftNote: parsed.data.giftNote } : {}),
      ...(nextDeliveryStatus !== undefined
        ? {
            deliveryStatus: nextDeliveryStatus,
            deliveryUpdatedAt: new Date(),
          }
        : {}),
      ...(typeof nextDeliveredBool === "boolean"
        ? {
            giftDelivered: nextDeliveredBool,
            giftDeliveredAt: nextDeliveredBool ? new Date() : null,
          }
        : {}),
    },
  });

  if (parsed.data.markRevealed && !existing.revealedAt) {
    await writeAuditLog({
      companyId: existing.event.companyId,
      actorId: user.id,
      action: "ENVELOPE_OPENED",
      entityType: "Assignment",
      entityId: existing.id,
      ipAddress: getClientIp(request),
    });
  }

  return NextResponse.json({
    assignment: {
      id: updated.id,
      revealedAt: updated.revealedAt,
      giftDelivered: updated.giftDelivered,
      giftDeliveredAt: updated.giftDeliveredAt,
      giftNote: updated.giftNote,
    },
  });
}
