import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { wishlistSchema } from "@/lib/validators";
import { writeAuditLog } from "@/lib/audit";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  const wishlist = await prisma.wishlist.findUnique({
    where: { eventId_userId: { eventId, userId: user.id } },
  });

  return NextResponse.json({ wishlist });
}

export async function PUT(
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

  const body = await request.json();
  const parsed = wishlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Hediye tercihleri geçersiz." },
      { status: 400 }
    );
  }

  const wishlist = await prisma.wishlist.upsert({
    where: { eventId_userId: { eventId, userId: user.id } },
    create: {
      eventId,
      userId: user.id,
      ...parsed.data,
    },
    update: {
      ...parsed.data,
    },
  });

  await writeAuditLog({
    companyId: event.companyId,
    actorId: user.id,
    action: "WISHLIST_SAVED",
    entityType: "Wishlist",
    entityId: wishlist.id,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({
    wishlist,
    message: "Hediye tercihleriniz kaydedildi! Yalnızca size hediye alacak kişiye gösterilecektir.",
  });
}
