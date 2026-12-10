import { NextResponse } from "next/server";
import { getBankSettings } from "@/lib/bank-settings";

export async function GET() {
  const bankInfo = await getBankSettings();
  return NextResponse.json({ bankInfo });
}
