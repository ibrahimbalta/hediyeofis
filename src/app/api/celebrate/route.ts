import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { createBoardSchema, createPublicBoard } from "@/lib/celebrate-public";

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const ip = getClientIp(request);
  const rl = checkRateLimit(`celebrate-create:${ip}`, 8, 3_600_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await request.json();
    const parsed = createBoardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Pano bilgileri geçersiz." },
        { status: 400 }
      );
    }

    const { slug, expiresAt } = await createPublicBoard(parsed.data, ip);

    return NextResponse.json(
      {
        slug,
        signUrl: `/birlikte-kutla/${slug}`,
        envelopeUrl: `/birlikte-kutla/${slug}/zarf`,
        expiresAt,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Celebrate Board Create Error]", error);
    return NextResponse.json(
      { error: "Tebrik panosu oluşturulurken hata oluştu." },
      { status: 500 }
    );
  }
}
