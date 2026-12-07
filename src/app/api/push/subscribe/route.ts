import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorizedResponse } from "@/lib/session";
import { csrfErrorResponse, verifyCsrfOrigin } from "@/lib/security";
import { isWebPushConfigured } from "@/lib/push";

const subscribeSchema = z.object({
  endpoint: z.string().url().max(2000),
  keys: z.object({
    p256dh: z.string().min(10).max(500),
    auth: z.string().min(10).max(500),
  }),
});

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  if (!isWebPushConfigured()) {
    return NextResponse.json(
      { error: "Anlık bildirimler (Web Push) bu ortamda henüz yapılandırılmadı." },
      { status: 503 }
    );
  }

  const body = await request.json();
  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz bildirim aboneliği." }, { status: 400 });
  }

  await prisma.pushSubscription.upsert({
    where: { endpoint: parsed.data.endpoint },
    create: {
      userId: user.id,
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
    },
    update: {
      userId: user.id,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
    },
  });

  return NextResponse.json({ message: "Anlık bildirimler etkinleştirildi." }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const body = (await request.json().catch(() => ({}))) as { endpoint?: string };
  if (body.endpoint) {
    await prisma.pushSubscription.deleteMany({
      where: { userId: user.id, endpoint: body.endpoint },
    });
  } else {
    await prisma.pushSubscription.deleteMany({ where: { userId: user.id } });
  }

  return NextResponse.json({ message: "Anlık bildirim aboneliği kapatıldı." });
}
