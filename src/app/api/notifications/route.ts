import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorizedResponse } from "@/lib/session";
import { csrfErrorResponse, verifyCsrfOrigin } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.notification.count({
      where: { userId: user.id, isRead: false },
    }),
  ]);

  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const body = await request.json().catch(() => ({}));
  const { notificationId, markAll } = body as {
    notificationId?: string;
    markAll?: boolean;
  };

  if (markAll) {
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ message: "Tüm bildirimler okundu olarak işaretlendi." });
  }

  if (notificationId) {
    await prisma.notification.updateMany({
      where: { id: notificationId, userId: user.id },
      data: { isRead: true },
    });
    return NextResponse.json({ message: "Bildirim okundu olarak işaretlendi." });
  }

  return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
}
