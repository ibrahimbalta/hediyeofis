import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, unauthorizedResponse } from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { DrawServiceError, executeEventDraw } from "@/modules/draw/service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const rl = checkRateLimit(`draw:${user.id}`, 10, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const { eventId } = await context.params;

  try {
    const result = await executeEventDraw({
      eventId,
      actorId: user.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({
      ...result,
      message: "Gizli çekiliş başarıyla tamamlandı! Tüm katılımcılara bildirim gönderildi.",
    });
  } catch (error) {
    if (error instanceof DrawServiceError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    console.error("[Execute Draw Error]", error);
    return NextResponse.json(
      { error: "Çekiliş sırasında beklenmeyen bir hata oluştu." },
      { status: 500 }
    );
  }
}
