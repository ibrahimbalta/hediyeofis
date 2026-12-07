import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";
import { assertFeature, PlanLimitError } from "@/modules/billing/plans";

const updateCompanySchema = z.object({
  name: z.string().trim().min(2, "Şirket adı en az 2 karakter olmalıdır.").max(100).optional(),
  industry: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(500).optional().nullable(),
  website: z
    .string()
    .trim()
    .max(200)
    .refine((v) => !v || /^https:\/\/.+/i.test(v), "Web sitesi https:// ile başlamalıdır.")
    .optional()
    .nullable(),
  logoUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^https:\/\/.+/i.test(v), "Logo URL'si https:// ile başlamalıdır.")
    .optional()
    .nullable(),
  brandColor: z
    .string()
    .trim()
    .refine((v) => !v || /^#[0-9A-Fa-f]{6}$/.test(v), "Marka rengi #RRGGBB formatında olmalıdır.")
    .optional()
    .nullable(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const member = await requireCompanyPermission(user.id, companyId, "company.manage");
  if (!member) {
    return forbiddenResponse("Şirket ayarlarını düzenleme yetkiniz yok.");
  }

  try {
    const body = await request.json();
    const parsed = updateCompanySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Şirket bilgileri geçersiz." },
        { status: 400 }
      );
    }

    if (parsed.data.brandColor) {
      await assertFeature(companyId, "branding", "Özel Marka Rengi");
    }

    const updated = await prisma.company.update({
      where: { id: companyId },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.industry !== undefined ? { industry: parsed.data.industry || null } : {}),
        ...(parsed.data.description !== undefined
          ? { description: parsed.data.description || null }
          : {}),
        ...(parsed.data.website !== undefined ? { website: parsed.data.website || null } : {}),
        ...(parsed.data.logoUrl !== undefined ? { logoUrl: parsed.data.logoUrl || null } : {}),
        ...(parsed.data.brandColor !== undefined
          ? { brandColor: parsed.data.brandColor || null }
          : {}),
      },
    });

    await writeAuditLog({
      companyId,
      actorId: user.id,
      action: "COMPANY_UPDATED",
      entityType: "Company",
      entityId: companyId,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ company: updated, message: "Şirket ayarları güncellendi." });
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("[Update Company Error]", error);
    return NextResponse.json({ error: "Şirket güncellenirken hata oluştu." }, { status: 500 });
  }
}
