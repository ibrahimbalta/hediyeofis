import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`quick-reveal:${ip}`, 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const { token } = await context.params;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const entry = await prisma.quickDrawEntry.findUnique({
    where: { tokenHash },
    include: { draw: true },
  });

  if (!entry || entry.draw.expiresAt < new Date()) {
    return NextResponse.json(
      { error: "Bu çekiliş bağlantısı geçersiz veya süresi dolmuş." },
      { status: 404 }
    );
  }

  if (!entry.viewedAt) {
    await prisma.quickDrawEntry.update({
      where: { id: entry.id },
      data: { viewedAt: new Date() },
    });
  }

  const hintsLog = await prisma.auditLog.findFirst({
    where: {
      action: "QUICK_DRAW_HINTS",
      entityType: "QuickDraw",
      entityId: entry.drawId,
    },
    select: { metadata: true },
  });

  const hintsMap =
    hintsLog?.metadata &&
    typeof hintsLog.metadata === "object" &&
    "hints" in hintsLog.metadata &&
    hintsLog.metadata.hints &&
    typeof hintsLog.metadata.hints === "object"
      ? (hintsLog.metadata.hints as Record<string, string>)
      : null;

  const receiverKey = entry.receiverName.trim().toLocaleLowerCase("tr-TR");
  const receiverHint = hintsMap?.[receiverKey] ?? null;

  return NextResponse.json(
    {
      title: entry.draw.title || "Hediye Çekilişi",
      budgetText: entry.draw.budgetText,
      giverName: entry.giverName,
      receiverName: entry.receiverName,
      receiverHint,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
