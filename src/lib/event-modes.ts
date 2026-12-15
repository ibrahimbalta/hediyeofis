import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const EVENT_MODE_ACTION = "EVENT_MODE_CONFIG";
export const COMPANY_GIFT_SELECTION_ACTION = "COMPANY_GIFT_SELECTION";

export const EVENT_GIFT_MODES = [
  "PEER_DRAW",
  "COMPANY_GIFT",
  "TEAM_CELEBRATION",
] as const;

export type EventGiftMode = (typeof EVENT_GIFT_MODES)[number];

export const giftOptionSchema = z.object({
  id: z.string().trim().min(1).max(40),
  title: z.string().trim().min(2, "Hediye adı en az 2 karakter olmalıdır.").max(80),
  description: z.string().trim().max(180).optional().default(""),
  emoji: z.string().trim().max(8).optional().default("🎁"),
});

export type GiftOption = z.infer<typeof giftOptionSchema>;

export const eventModeConfigSchema = z.object({
  mode: z.enum(EVENT_GIFT_MODES).default("PEER_DRAW"),
  giftOptions: z.array(giftOptionSchema).max(8).optional().default([]),
  allowDeliveryNote: z.boolean().optional().default(true),
  honoreeName: z.string().trim().max(80).optional().default(""),
  celebrationNote: z.string().trim().max(240).optional().default(""),
});

export type EventModeConfig = z.infer<typeof eventModeConfigSchema>;

export const giftChoiceSubmitSchema = z.object({
  optionId: z.string().trim().min(1, "Lütfen bir hediye seçin.").max(40),
  note: z.string().trim().max(240).optional().default(""),
});

export interface EmployeeGiftSelection {
  userId: string;
  userName: string;
  userEmail: string;
  department: string | null;
  optionId: string;
  optionTitle: string;
  note: string;
  selectedAt: string;
}

export const DEFAULT_COMPANY_GIFT_OPTIONS: Record<"tr" | "en" | "de", GiftOption[]> = {
  tr: [
    {
      id: "coffee-set",
      title: "Özel Kahve & Termos Seti",
      description: "Nitelikli filtre kahve ve paslanmaz çelik termos kupa.",
      emoji: "☕",
    },
    {
      id: "tech-pack",
      title: "Teknoloji & Masa Aksesuarı",
      description: "Kablosuz şarj standı ve şık masa düzenleyici.",
      emoji: "🎧",
    },
    {
      id: "book-voucher",
      title: "Kitap & Kültür Hediye Çeki",
      description: "Sevdiğiniz kitaplar ve kültür etkinlikleri için dijital çek.",
      emoji: "📚",
    },
    {
      id: "charity-donation",
      title: "Doğa & Eğitim Bağış Sertifikası",
      description: "Adınıza fidan dikimi veya öğrenci burs desteği.",
      emoji: "🌱",
    },
  ],
  en: [
    {
      id: "coffee-set",
      title: "Artisan Coffee & Tumbler Set",
      description: "Specialty roast beans paired with an insulated travel mug.",
      emoji: "☕",
    },
    {
      id: "tech-pack",
      title: "Desk & Tech Essentials",
      description: "Wireless charging dock and minimalist workspace organizer.",
      emoji: "🎧",
    },
    {
      id: "book-voucher",
      title: "Books & Culture Gift Card",
      description: "Digital voucher for books, podcasts, or cultural events.",
      emoji: "📚",
    },
    {
      id: "charity-donation",
      title: "Tree Planting & Charity Donation",
      description: "A verified sustainability or education donation in your name.",
      emoji: "🌱",
    },
  ],
  de: [
    {
      id: "coffee-set",
      title: "Kaffee- & Thermobecher-Set",
      description: "Spezialitätenkaffee kombiniert mit einem Edelstahl-Thermobecher.",
      emoji: "☕",
    },
    {
      id: "tech-pack",
      title: "Tech- & Schreibtisch-Set",
      description: "Kabellose Ladestation und minimalistischer Desk-Organizer.",
      emoji: "🎧",
    },
    {
      id: "book-voucher",
      title: "Buch- & Kulturgutschein",
      description: "Digitaler Gutschein für Bücher, Hörbücher oder Kultur.",
      emoji: "📚",
    },
    {
      id: "charity-donation",
      title: "Spenden- & Nachhaltigkeitszertifikat",
      description: "Baumpflanzung oder Bildungsförderung in Ihrem Namen.",
      emoji: "🌱",
    },
  ],
};

export async function saveEventModeConfig(
  companyId: string,
  eventId: string,
  actorId: string,
  config: EventModeConfig
): Promise<void> {
  await prisma.auditLog.create({
    data: {
      companyId,
      actorId,
      action: EVENT_MODE_ACTION,
      entityType: "Event",
      entityId: eventId,
      metadata: config,
    },
  });
}

export async function getEventModeConfig(
  companyId: string,
  eventId: string
): Promise<EventModeConfig> {
  const log = await prisma.auditLog.findFirst({
    where: {
      companyId,
      action: EVENT_MODE_ACTION,
      entityType: "Event",
      entityId: eventId,
    },
    orderBy: { createdAt: "desc" },
    select: { metadata: true },
  });

  if (!log?.metadata || typeof log.metadata !== "object") {
    return {
      mode: "PEER_DRAW",
      giftOptions: [],
      allowDeliveryNote: true,
      honoreeName: "",
      celebrationNote: "",
    };
  }

  const parsed = eventModeConfigSchema.safeParse(log.metadata);
  if (!parsed.success) {
    return {
      mode: "PEER_DRAW",
      giftOptions: [],
      allowDeliveryNote: true,
      honoreeName: "",
      celebrationNote: "",
    };
  }

  return parsed.data;
}

export async function saveCompanyGiftSelection(params: {
  companyId: string;
  eventId: string;
  userId: string;
  optionId: string;
  optionTitle: string;
  note: string;
}): Promise<{ optionId: string; optionTitle: string; note: string; selectedAt: string }> {
  const selectedAt = new Date().toISOString();
  await prisma.auditLog.create({
    data: {
      companyId: params.companyId,
      actorId: params.userId,
      action: COMPANY_GIFT_SELECTION_ACTION,
      entityType: "Event",
      entityId: params.eventId,
      metadata: {
        optionId: params.optionId,
        optionTitle: params.optionTitle,
        note: params.note,
        selectedAt,
      },
    },
  });

  return {
    optionId: params.optionId,
    optionTitle: params.optionTitle,
    note: params.note,
    selectedAt,
  };
}

export async function getCompanyGiftSelections(
  companyId: string,
  eventId: string
): Promise<EmployeeGiftSelection[]> {
  const logs = await prisma.auditLog.findMany({
    where: {
      companyId,
      action: COMPANY_GIFT_SELECTION_ACTION,
      entityType: "Event",
      entityId: eventId,
      actorId: { not: null },
    },
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
          memberships: {
            where: { companyId },
            select: { department: { select: { name: true } } },
            take: 1,
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Deduplicate by actorId keeping the latest selection per employee
  const byUser = new Map<string, EmployeeGiftSelection>();
  for (const log of logs) {
    if (!log.actorId || !log.actor || byUser.has(log.actorId)) continue;
    if (!log.metadata || typeof log.metadata !== "object") continue;
    const m = log.metadata as Record<string, unknown>;
    byUser.set(log.actorId, {
      userId: log.actor.id,
      userName: log.actor.name,
      userEmail: log.actor.email,
      department: log.actor.memberships[0]?.department?.name ?? null,
      optionId: String(m.optionId ?? ""),
      optionTitle: String(m.optionTitle ?? ""),
      note: String(m.note ?? ""),
      selectedAt: String(m.selectedAt ?? log.createdAt.toISOString()),
    });
  }

  return Array.from(byUser.values()).sort((a, b) =>
    a.userName.localeCompare(b.userName, "tr")
  );
}

/**
 * Formula-injection safe CSV cell formatter (OWASP CSV Injection defense).
 */
export function escapeCsvCell(raw: string): string {
  const s = String(raw ?? "").replace(/\r?\n/g, " ").trim();
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}
