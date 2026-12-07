import { NextRequest, NextResponse } from "next/server";
import { DeliveryStatus, EventStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import { csrfErrorResponse, verifyCsrfOrigin } from "@/lib/security";

const receivedSchema = z.object({
  received: z.boolean(),
});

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
    select: { id: true, companyId: true, status: true },
  });
  if (!event) return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  if (event.status !== EventStatus.DRAWN && event.status !== EventStatus.COMPLETED) {
    return NextResponse.json(
      { error: "Bu etkinlikte henüz teslimat aşamasına geçilmedi." },
      { status: 409 }
    );
  }

  const body = await request.json();
  const parsed = receivedSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz veri." }, { status: 400 });
  }

  const assignment = await prisma.assignment.findUnique({
    where: { eventId_receiverId: { eventId: event.id, receiverId: user.id } },
    select: { id: true },
  });
  if (!assignment) {
    return NextResponse.json({ error: "Eşleşme bulunamadı." }, { status: 404 });
  }

  const now = new Date();
  const updated = await prisma.assignment.update({
    where: { id: assignment.id },
    data: parsed.data.received
      ? {
          receivedAt: now,
          notReceivedReportedAt: null,
          deliveryStatus: DeliveryStatus.DELIVERED,
          giftDelivered: true,
          deliveryUpdatedAt: now,
        }
      : {
          receivedAt: null,
          notReceivedReportedAt: now,
          deliveryStatus: DeliveryStatus.NOT_RECEIVED,
          deliveryUpdatedAt: now,
        },
    select: {
      deliveryStatus: true,
      receivedAt: true,
      notReceivedReportedAt: true,
    },
  });

  return NextResponse.json({
    status: updated,
    message: parsed.data.received
      ? "Hediyenizi teslim aldığınızı bildirdiniz!"
      : "Teslim alınmadığı bilgisi kaydedildi.",
  });
}
