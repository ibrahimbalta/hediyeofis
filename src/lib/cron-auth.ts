import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export function verifyCronRequest(request: NextRequest): NextResponse | null {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET ortam değişkeni yapılandırılmadı." },
      { status: 503 }
    );
  }

  const header = request.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;

  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Yetkisiz cron isteği." }, { status: 401 });
  }

  return null;
}
