import { NextRequest, NextResponse } from "next/server";
import { EventStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyCronRequest } from "@/lib/cron-auth";

export async function GET(request: NextRequest) {
  const authError = verifyCronRequest(request);
  if (authError) return authError;

  const now = new Date();
  const retentionDays = Math.max(
    30,
    Number(process.env.DATA_RETENTION_DAYS || 180) || 180
  );
  const cutoff = new Date(now.getTime() - retentionDays * 86_400_000);

  // 1. Delete expired public QuickDraws (entries cascade delete)
  const expiredQuickDraws = await prisma.quickDraw.deleteMany({
    where: { expiresAt: { lt: now } },
  });

  // 2. KVKK data retention: delete AnonMessages & Wishlists of old COMPLETED events
  const oldCompletedEvents = await prisma.event.findMany({
    where: {
      status: EventStatus.COMPLETED,
      updatedAt: { lt: cutoff },
    },
    select: { id: true },
  });

  const oldIds = oldCompletedEvents.map((e) => e.id);
  let deletedMessages = 0;
  let deletedWishlists = 0;

  if (oldIds.length > 0) {
    const [mRes, wRes] = await Promise.all([
      prisma.anonMessage.deleteMany({ where: { eventId: { in: oldIds } } }),
      prisma.wishlist.deleteMany({ where: { eventId: { in: oldIds } } }),
    ]);
    deletedMessages = mRes.count;
    deletedWishlists = wRes.count;
  }

  return NextResponse.json({
    ok: true,
    deletedQuickDraws: expiredQuickDraws.count,
    deletedMessages,
    deletedWishlists,
    retentionDays,
  });
}
