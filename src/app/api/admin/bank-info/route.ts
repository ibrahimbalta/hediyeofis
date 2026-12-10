import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { saveBankSettings } from "@/lib/bank-settings";
import {
  forbiddenResponse,
  getSessionUser,
  isSystemAdmin,
  unauthorizedResponse,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";

const bankSettingsSchema = z.object({
  bankName: z.string().trim().max(120),
  accountHolder: z.string().trim().max(160),
  ibanTry: z.string().trim().max(64),
  ibanEur: z.string().trim().max(64).optional().default(""),
  branchOrSwift: z.string().trim().max(80).optional().default(""),
  note: z.string().trim().max(400).optional().default(""),
});

export async function PUT(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();
  if (!isSystemAdmin(user.role)) {
    return forbiddenResponse(
      "Süper Admin yetkisi gerekli. Lütfen Süper Admin hesabıyla tekrar giriş yapın."
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = bankSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz banka / IBAN bilgileri." }, { status: 400 });
  }

  const bankInfo = await saveBankSettings(user.id, parsed.data, getClientIp(request));
  return NextResponse.json({
    bankInfo,
    message: "Havale / EFT (IBAN) bilgileri güncellendi.",
  });
}
