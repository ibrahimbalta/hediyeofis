import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { canManageEvent } from "@/modules/rbac/permissions";
import {
  escapeCsvCell,
  getCompanyGiftSelections,
  getEventModeConfig,
  giftChoiceSubmitSchema,
  saveCompanyGiftSelection,
} from "@/lib/event-modes";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { departments: { select: { departmentId: true } } },
  });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) {
    return forbiddenResponse("Bu etkinliğe erişim yetkiniz yok.");
  }

  const isAdmin = canManageEvent(membership, event);
  const config = await getEventModeConfig(event.companyId, event.id);
  const selections = await getCompanyGiftSelections(event.companyId, event.id);
  const mySelection = selections.find((s) => s.userId === user.id) ?? null;

  // CSV Export for HR Admins only
  if (request.nextUrl.searchParams.get("format") === "csv") {
    if (!isAdmin) {
      return forbiddenResponse("Sipariş listesini yalnızca etkinlik yöneticileri indirebilir.");
    }
    const header = [
      "Ad Soyad",
      "E-posta",
      "Departman",
      "Seçilen Hediye",
      "Beden / Teslimat Notu",
      "Seçim Tarihi",
    ]
      .map(escapeCsvCell)
      .join(",");

    const rows = selections.map((s) =>
      [
        s.userName,
        s.userEmail,
        s.department ?? "",
        s.optionTitle,
        s.note,
        new Date(s.selectedAt).toLocaleString("tr-TR"),
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csv = `\uFEFF${[header, ...rows].join("\n")}`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="surprillo-hediye-secimleri-${event.id.slice(-6)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  // Option tally summary
  const tally = config.giftOptions.map((opt) => ({
    optionId: opt.id,
    title: opt.title,
    emoji: opt.emoji,
    count: selections.filter((s) => s.optionId === opt.id).length,
  }));

  return NextResponse.json(
    {
      config,
      mySelection,
      totalSelected: selections.length,
      tally,
      selections: isAdmin ? selections : [],
      isAdmin,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const rl = checkRateLimit(`gift-choice:${user.id}`, 20, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, companyId: true, status: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) {
    return forbiddenResponse("Bu etkinliğe erişim yetkiniz yok.");
  }

  if (event.status === "CANCELLED" || event.status === "COMPLETED") {
    return NextResponse.json(
      { error: "Bu etkinlik sona erdiği için hediye seçimi kapatılmıştır." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = giftChoiceSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Seçim bilgileri geçersiz." },
        { status: 400 }
      );
    }

    const config = await getEventModeConfig(event.companyId, event.id);
    if (config.mode !== "COMPANY_GIFT") {
      return NextResponse.json(
        { error: "Bu etkinlik şirket hediye seçimi modunda değil." },
        { status: 400 }
      );
    }

    const chosen = config.giftOptions.find((o) => o.id === parsed.data.optionId);
    if (!chosen) {
      return NextResponse.json(
        { error: "Seçilen hediye seçeneği geçerli değil." },
        { status: 400 }
      );
    }

    const saved = await saveCompanyGiftSelection({
      companyId: event.companyId,
      eventId: event.id,
      userId: user.id,
      optionId: chosen.id,
      optionTitle: chosen.title,
      note: parsed.data.note,
    });

    return NextResponse.json(
      { selection: saved, message: "Hediye seçiminiz kaydedildi!" },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[Gift Choice Submit Error]", error);
    return NextResponse.json(
      { error: "Hediye seçimi kaydedilirken hata oluştu." },
      { status: 500 }
    );
  }
}
