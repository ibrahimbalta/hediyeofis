import { NextRequest, NextResponse } from "next/server";
import { DeliveryStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, companyId: true, eventDate: true, title: true },
  });
  if (!event) return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  const assignment = await prisma.assignment.findUnique({
    where: { eventId_receiverId: { eventId: event.id, receiverId: user.id } },
    include: { giftCard: true },
  });

  if (!assignment || !assignment.giftCard || !assignment.giftCard.sharedWithReceiver) {
    return NextResponse.json({ card: null });
  }

  const unlocked =
    assignment.deliveryStatus === DeliveryStatus.DELIVERED ||
    Date.now() >= event.eventDate.getTime();

  if (!unlocked) {
    return NextResponse.json({ card: null, lockedUntilEventDate: event.eventDate });
  }

  // Strictly omit giver identity!
  return NextResponse.json({
    eventTitle: event.title,
    card: {
      template: assignment.giftCard.template,
      message: assignment.giftCard.message,
      signature: assignment.giftCard.signature || "Gizli Hediye Arkadaşın",
      updatedAt: assignment.giftCard.updatedAt,
    },
  });
}
