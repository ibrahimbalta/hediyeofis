import { NextRequest, NextResponse } from "next/server";
import { getBankSettings } from "@/lib/bank-settings";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`bank-info:${ip}`, 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const bankInfo = await getBankSettings();
  return NextResponse.json(
    { bankInfo },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
