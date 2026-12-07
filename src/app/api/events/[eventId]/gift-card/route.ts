import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import { csrfErrorResponse, verifyCsrfOrigin } from "@/lib/security";
import { GIFT_CARD_TEMPLATE_IDS } from "@/modules/giftcards/templates";

const giftCardSchema = z.object({
  template: z.string().refine((v) => GIFT_CARD_TEMPLATE_IDS.includes(v), "Geçersiz kart teması."),
  message: z
    .string()
    .trim()
    .min(1, "Kart mesajı boş olamaz.")
    .max(400, "Kart mesajı en fazla 400 karakter olabilir."),
  signature: z
    .string()
    .trim()
    .max(60, "İmza en fazla 60 karakter olabilir.")
    .optional()
    .default("Gizli Hediye Arkadaşın"),
  sharedWithReceiver: z.boolean().optional().default(false),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, companyId: true, title: true },
  });
  if (!event) return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  const assignment = await prisma.assignment.findUnique({
    where: { eventId_giverId: { eventId: event.id, giverId: user.id } },
    include: {
      receiver: { select: { name: true } },
      giftCard: true,
    },
  });
  if (!assignment) {
    return forbiddenResponse("Bu etkinlikte size ait bir hediye eşleşmesi bulunamadı.");
  }

  return NextResponse.json({
    eventTitle: event.title,
    receiverName: assignment.receiver.name,
    card: assignment.giftCard,
  });
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, companyId: true },
  });
  if (!event) return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  const assignment = await prisma.assignment.findUnique({
    where: { eventId_giverId: { eventId: event.id, giverId: user.id } },
    select: { id: true },
  });
  if (!assignment) {
    return forbiddenResponse("Bu etkinlikte size ait bir hediye eşleşmesi bulunamadı.");
  }

  const body = await request.json();
  const parsed = giftCardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Kart bilgileri geçersiz." },
      { status: 400 }
    );
  }

  const card = await prisma.giftCard.upsert({
    where: { assignmentId: assignment.id },
    create: {
      assignmentId: assignment.id,
      template: parsed.data.template,
      message: parsed.data.message,
      signature: parsed.data.signature || "Gizli Hediye Arkadaşın",
      sharedWithReceiver: parsed.data.sharedWithReceiver,
    },
    update: {
      template: parsed.data.template,
      message: parsed.data.message,
      signature: parsed.data.signature || "Gizli Hediye Arkadaşın",
      sharedWithReceiver: parsed.data.sharedWithReceiver,
    },
  });

  return NextResponse.json({ card, message: "Dijital hediye kartınız kaydedildi." });
}
