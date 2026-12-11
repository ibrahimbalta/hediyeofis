import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  forbiddenResponse,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import {
  getCompanyCelebrations,
  saveCompanyCelebrations,
  sortCelebrationsByUpcoming,
} from "@/lib/celebrations";
import { broadcastCompanyWebhook } from "@/lib/webhooks";

const celebrationEntrySchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(2).max(100),
  type: z.enum(["BIRTHDAY", "ANNIVERSARY"]),
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(31),
  department: z.string().trim().max(80).optional(),
});

const saveSchema = z.object({
  items: z.array(celebrationEntrySchema).max(250),
});

const shoutoutSchema = z.object({
  id: z.string().trim().min(1),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const member = await requireCompanyPermission(user.id, companyId, "company.manage");
  if (!member) {
    return forbiddenResponse("Kutlama takvimini görüntüleme yetkiniz yok.");
  }

  const items = await getCompanyCelebrations(companyId);
  return NextResponse.json({ items: sortCelebrationsByUpcoming(items) });
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const member = await requireCompanyPermission(user.id, companyId, "company.manage");
  if (!member) {
    return forbiddenResponse("Kutlama takvimini düzenleme yetkiniz yok.");
  }

  try {
    const body = await request.json();
    const parsed = saveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Kutlama verileri geçersiz." },
        { status: 400 }
      );
    }

    const saved = await saveCompanyCelebrations(
      companyId,
      user.id,
      parsed.data.items,
      getClientIp(request)
    );

    return NextResponse.json({
      items: sortCelebrationsByUpcoming(saved),
      message: "Yıllık kutlama takvimi güncellendi.",
    });
  } catch (error) {
    console.error("[Save Celebrations Error]", error);
    return NextResponse.json(
      { error: "Kutlama takvimi kaydedilirken hata oluştu." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const member = await requireCompanyPermission(user.id, companyId, "company.manage");
  if (!member) {
    return forbiddenResponse("Kutlama duyurusu gönderme yetkiniz yok.");
  }

  const rl = checkRateLimit(`celebration-shoutout:${companyId}`, 10, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await request.json();
    const parsed = shoutoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Geçersiz kutlama kaydı." }, { status: 400 });
    }

    const items = await getCompanyCelebrations(companyId);
    const target = items.find((i) => i.id === parsed.data.id);
    if (!target) {
      return NextResponse.json({ error: "Kutlama kaydı bulunamadı." }, { status: 404 });
    }

    const isBirthday = target.type === "BIRTHDAY";
    await broadcastCompanyWebhook(companyId, "reminder", {
      title: isBirthday
        ? `İyi ki Doğdun, ${target.name}!`
        : `Tebrikler ${target.name} — İş Yıldönümü!`,
      message: isBirthday
        ? `Tüm ekip olarak ${target.name} için harika bir yeni yaş diliyoruz! Surprillo üzerinden tebrik veya sürpriz etkinliği başlatabilirsiniz.`
        : `${target.name} ile birlikte nice başarılı yıllara! Emekleri ve katkıları için teşekkür ederiz.`,
      ctaLabel: "Surprillo'da Kutla",
      path: "/etkinlikler/yeni",
      meta: [
        { label: "Tür", value: isBirthday ? "Doğum Günü 🎂" : "İş Yıldönümü 🏆" },
        ...(target.department ? [{ label: "Departman", value: target.department }] : []),
      ],
    });

    return NextResponse.json({
      message: `${target.name} için kutlama mesajı bağlı Slack/Teams kanallarına gönderildi!`,
    });
  } catch (error) {
    console.error("[Celebration Shoutout Error]", error);
    return NextResponse.json(
      { error: "Kutlama mesajı gönderilirken hata oluştu." },
      { status: 500 }
    );
  }
}
