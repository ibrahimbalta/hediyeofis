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
  getCompanyWebhookSettings,
  isValidSlackWebhookUrl,
  isValidTeamsWebhookUrl,
  saveCompanyWebhookSettings,
  sendSlackWebhook,
  sendTeamsWebhook,
} from "@/lib/webhooks";

const webhookSettingsSchema = z.object({
  slackWebhookUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => isValidSlackWebhookUrl(v),
      "Slack Webhook URL'si https://hooks.slack.com/services/... ile başlamalıdır."
    )
    .default(""),
  teamsWebhookUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => isValidTeamsWebhookUrl(v),
      "Microsoft Teams Webhook URL'si geçerli bir https://*.webhook.office.com veya Teams Workflow adresi olmalıdır."
    )
    .default(""),
  notifyOnNewEvent: z.boolean().default(true),
  notifyOnDraw: z.boolean().default(true),
  notifyOnReminder: z.boolean().default(true),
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
    return forbiddenResponse("Entegrasyon ayarlarını görüntüleme yetkiniz yok.");
  }

  const settings = await getCompanyWebhookSettings(companyId);
  return NextResponse.json({ settings });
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
    return forbiddenResponse("Entegrasyon ayarlarını düzenleme yetkiniz yok.");
  }

  try {
    const body = await request.json();
    const parsed = webhookSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Webhook ayarları geçersiz." },
        { status: 400 }
      );
    }

    const saved = await saveCompanyWebhookSettings(
      companyId,
      user.id,
      parsed.data,
      getClientIp(request)
    );

    return NextResponse.json({
      settings: saved,
      message: "Slack & Microsoft Teams entegrasyon ayarları kaydedildi.",
    });
  } catch (error) {
    console.error("[Save Webhooks Error]", error);
    return NextResponse.json(
      { error: "Entegrasyon ayarları kaydedilirken hata oluştu." },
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
    return forbiddenResponse("Test bildirimi gönderme yetkiniz yok.");
  }

  const rl = checkRateLimit(`webhook-test:${companyId}`, 5, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = (await request.json().catch(() => ({}))) as {
      slackWebhookUrl?: string;
      teamsWebhookUrl?: string;
    };
    const stored = await getCompanyWebhookSettings(companyId);

    const slackUrl = (body.slackWebhookUrl ?? stored.slackWebhookUrl ?? "").trim();
    const teamsUrl = (body.teamsWebhookUrl ?? stored.teamsWebhookUrl ?? "").trim();

    if (!slackUrl && !teamsUrl) {
      return NextResponse.json(
        { error: "Test göndermek için en az bir Slack veya Teams Webhook URL'si girin." },
        { status: 400 }
      );
    }

    if (slackUrl && !isValidSlackWebhookUrl(slackUrl)) {
      return NextResponse.json(
        { error: "Slack Webhook URL'si geçersiz." },
        { status: 400 }
      );
    }

    if (teamsUrl && !isValidTeamsWebhookUrl(teamsUrl)) {
      return NextResponse.json(
        { error: "Microsoft Teams Webhook URL'si geçersiz." },
        { status: 400 }
      );
    }

    const testPayload = {
      title: "Surprillo Bağlantı Testi Başarılı!",
      message:
        "Şirketinizin yeni etkinlik duyuruları, gizli çekiliş tamamlanma bildirimleri ve hatırlatmalar artık otomatik olarak bu kanala iletilecek.",
      ctaLabel: "Surprillo Paneline Git",
      path: "/panel",
      meta: [
        { label: "Gizlilik", value: "Zero-Knowledge Aktif" },
        { label: "Durum", value: "Canlı Senkronizasyon" },
      ],
    };

    const results: {
      slack?: { ok: boolean; error?: string };
      teams?: { ok: boolean; error?: string };
    } = {};

    if (slackUrl) {
      results.slack = await sendSlackWebhook(slackUrl, testPayload);
    }
    if (teamsUrl) {
      results.teams = await sendTeamsWebhook(teamsUrl, testPayload);
    }

    const allOk =
      (!results.slack || results.slack.ok) && (!results.teams || results.teams.ok);

    if (!allOk) {
      return NextResponse.json(
        {
          error:
            results.slack?.error ||
            results.teams?.error ||
            "Webhook test mesajı iletilemedi.",
          results,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      message: "Test bildirimi bağlı kanallara başarıyla gönderildi!",
      results,
    });
  } catch (error) {
    console.error("[Test Webhook Error]", error);
    return NextResponse.json(
      { error: "Test bildirimi gönderilirken hata oluştu." },
      { status: 500 }
    );
  }
}
