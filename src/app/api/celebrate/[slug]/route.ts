import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import {
  addNoteSchema,
  addPublicBoardNote,
  getPublicBoardBySlug,
} from "@/lib/celebrate-public";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`celebrate-read:${ip}`, 60, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const { slug } = await context.params;
  const board = await getPublicBoardBySlug(slug);
  if (!board) {
    return NextResponse.json(
      { error: "Tebrik panosu bulunamadı veya süresi dolmuş." },
      { status: 404 }
    );
  }

  return NextResponse.json(board, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const ip = getClientIp(request);
  const rl = checkRateLimit(`celebrate-sign:${ip}`, 20, 3_600_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const { slug } = await context.params;
    const body = await request.json();
    const parsed = addNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Tebrik notu geçersiz." },
        { status: 400 }
      );
    }

    const result = await addPublicBoardNote(slug, parsed.data);
    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status ?? 400 }
      );
    }

    return NextResponse.json(
      { note: result.note },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Celebrate Note Create Error]", error);
    return NextResponse.json(
      { error: "Not eklenirken hata oluştu." },
      { status: 500 }
    );
  }
}
