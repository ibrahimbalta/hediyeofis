import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateSecureToken } from "@/lib/security";

export const PUBLIC_BOARD_ACTION = "PUBLIC_CELEBRATION_BOARD";
export const PUBLIC_NOTE_ACTION = "PUBLIC_CELEBRATION_NOTE";
export const PUBLIC_BOARD_ENTITY = "CelebrationBoard";

export const CELEBRATE_OCCASIONS = [
  {
    id: "birthday",
    emoji: "🎂",
    label: "Doğum Günü",
    labels: { tr: "Doğum Günü", en: "Birthday", de: "Geburtstag" },
    sampleTitle: (name: string) => `${name} İyi ki Doğdun!`,
    sampleTitles: {
      tr: (name: string) => `${name} İyi ki Doğdun!`,
      en: (name: string) => `Happy Birthday, ${name}!`,
      de: (name: string) => `Alles Gute zum Geburtstag, ${name}!`,
    },
  },
  {
    id: "graduation",
    emoji: "🎓",
    label: "Mezuniyet",
    labels: { tr: "Mezuniyet", en: "Graduation", de: "Abschluss" },
    sampleTitle: (name: string) => `${name} Tebrikler!`,
    sampleTitles: {
      tr: (name: string) => `${name} Tebrikler!`,
      en: (name: string) => `Congrats, ${name}!`,
      de: (name: string) => `Herzlichen Glückwunsch, ${name}!`,
    },
  },
  {
    id: "wedding",
    emoji: "💍",
    label: "Düğün / Nişan",
    labels: { tr: "Düğün / Nişan", en: "Wedding / Engagement", de: "Hochzeit / Verlobung" },
    sampleTitle: (name: string) => `${name} Bir Ömür Mutluluklar!`,
    sampleTitles: {
      tr: (name: string) => `${name} Bir Ömür Mutluluklar!`,
      en: (name: string) => `Wishing You Joy, ${name}!`,
      de: (name: string) => `Alles Glück der Welt, ${name}!`,
    },
  },
  {
    id: "baby",
    emoji: "👶",
    label: "Hoş Geldin Bebek",
    labels: { tr: "Hoş Geldin Bebek", en: "New Baby", de: "Willkommen Baby" },
    sampleTitle: (name: string) => `Hoş Geldin ${name}!`,
    sampleTitles: {
      tr: (name: string) => `Hoş Geldin ${name}!`,
      en: (name: string) => `Welcome, ${name}!`,
      de: (name: string) => `Willkommen, ${name}!`,
    },
  },
  {
    id: "teachers",
    emoji: "🍎",
    label: "Öğretmenler Günü",
    labels: { tr: "Öğretmenler Günü", en: "Teacher Appreciation", de: "Danke an Lehrkraft" },
    sampleTitle: (name: string) => `Canım Öğretmenimiz ${name}`,
    sampleTitles: {
      tr: (name: string) => `Canım Öğretmenimiz ${name}`,
      en: (name: string) => `Thank You, ${name}!`,
      de: (name: string) => `Vielen Dank, ${name}!`,
    },
  },
  {
    id: "mothers",
    emoji: "💐",
    label: "Anneler / Babalar Günü",
    labels: { tr: "Anneler / Babalar Günü", en: "Mother's / Father's Day", de: "Mutter- / Vatertag" },
    sampleTitle: (name: string) => `Canım ${name}`,
    sampleTitles: {
      tr: (name: string) => `Canım ${name}`,
      en: (name: string) => `With Love, ${name}`,
      de: (name: string) => `Von Herzen für ${name}`,
    },
  },
  {
    id: "farewell",
    emoji: "✨",
    label: "Veda / Yeni Başlangıç",
    labels: { tr: "Veda / Yeni Başlangıç", en: "Farewell / New Chapter", de: "Abschied / Neustart" },
    sampleTitle: (name: string) => `${name} Yolun Açık Olsun!`,
    sampleTitles: {
      tr: (name: string) => `${name} Yolun Açık Olsun!`,
      en: (name: string) => `Best Wishes, ${name}!`,
      de: (name: string) => `Alles Gute für die Zukunft, ${name}!`,
    },
  },
  {
    id: "custom",
    emoji: "🎁",
    label: "Özel Kutlama",
    labels: { tr: "Özel Kutlama", en: "Special Occasion", de: "Besonderer Anlass" },
    sampleTitle: (name: string) => `${name} İçin Sürpriz`,
    sampleTitles: {
      tr: (name: string) => `${name} İçin Sürpriz`,
      en: (name: string) => `A Surprise for ${name}`,
      de: (name: string) => `Eine Überraschung für ${name}`,
    },
  },
] as const;

export const NOTE_ACCENTS = ["cream", "gold", "rose", "burgundy", "sage"] as const;
export type NoteAccent = (typeof NOTE_ACCENTS)[number];

export const createBoardSchema = z.object({
  recipientName: z.string().trim().min(2, "Kutlanan kişinin adını yazın.").max(60),
  title: z.string().trim().min(3, "Pano başlığı en az 3 karakter olmalıdır.").max(90),
  occasion: z.string().trim().max(30).optional().default("birthday"),
  creatorName: z.string().trim().min(2, "Adınızı yazın.").max(60),
  initialMessage: z.string().trim().max(600).optional().default(""),
});

export const addNoteSchema = z.object({
  authorName: z.string().trim().min(2, "Adınızı yazın.").max(60),
  relation: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(3, "Tebrik mesajınız en az 3 karakter olmalıdır.").max(600),
  emoji: z.string().trim().max(8).optional().default("🎉"),
  accent: z.enum(NOTE_ACCENTS).optional().default("cream"),
});

export interface PublicBoardData {
  slug: string;
  recipientName: string;
  title: string;
  occasion: string;
  creatorName: string;
  createdAt: string;
  expiresAt: string;
  notes: PublicBoardNote[];
}

export interface PublicBoardNote {
  id: string;
  authorName: string;
  relation: string;
  message: string;
  emoji: string;
  accent: NoteAccent;
  createdAt: string;
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function createPublicBoard(
  input: z.infer<typeof createBoardSchema>,
  ip: string
): Promise<{ slug: string; expiresAt: string }> {
  const slug = generateSecureToken(12);
  const expiresAt = new Date(Date.now() + 90 * 86_400_000).toISOString(); // 90 gün
  const salt = process.env.AUTH_SECRET || "surprillo-celebrate";

  await prisma.auditLog.create({
    data: {
      action: PUBLIC_BOARD_ACTION,
      entityType: PUBLIC_BOARD_ENTITY,
      entityId: slug,
      metadata: {
        recipientName: input.recipientName,
        title: input.title,
        occasion: input.occasion || "birthday",
        creatorName: input.creatorName,
        expiresAt,
        creatorIpHash: sha256(`${ip}:${salt}`),
      },
    },
  });

  if (input.initialMessage && input.initialMessage.trim().length >= 3) {
    const occ = CELEBRATE_OCCASIONS.find((o) => o.id === input.occasion);
    await prisma.auditLog.create({
      data: {
        action: PUBLIC_NOTE_ACTION,
        entityType: PUBLIC_BOARD_ENTITY,
        entityId: slug,
        metadata: {
          authorName: input.creatorName,
          relation: "Organizatör",
          message: input.initialMessage.trim(),
          emoji: occ?.emoji ?? "🎉",
          accent: "gold",
        },
      },
    });
  }

  return { slug, expiresAt };
}

export async function getPublicBoardBySlug(slug: string): Promise<PublicBoardData | null> {
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(slug)) return null;

  const boardLog = await prisma.auditLog.findFirst({
    where: {
      action: PUBLIC_BOARD_ACTION,
      entityType: PUBLIC_BOARD_ENTITY,
      entityId: slug,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!boardLog || !boardLog.metadata || typeof boardLog.metadata !== "object") {
    return null;
  }

  const meta = boardLog.metadata as Record<string, unknown>;
  const expiresAt = typeof meta.expiresAt === "string" ? meta.expiresAt : "";
  if (expiresAt && new Date(expiresAt) < new Date()) {
    return null;
  }

  const noteLogs = await prisma.auditLog.findMany({
    where: {
      action: PUBLIC_NOTE_ACTION,
      entityType: PUBLIC_BOARD_ENTITY,
      entityId: slug,
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const notes: PublicBoardNote[] = noteLogs.flatMap((n) => {
    if (!n.metadata || typeof n.metadata !== "object") return [];
    const nm = n.metadata as Record<string, unknown>;
    const accent = NOTE_ACCENTS.includes(nm.accent as NoteAccent)
      ? (nm.accent as NoteAccent)
      : "cream";
    return [
      {
        id: n.id,
        authorName: String(nm.authorName ?? "Misafir"),
        relation: String(nm.relation ?? ""),
        message: String(nm.message ?? ""),
        emoji: String(nm.emoji ?? "🎉"),
        accent,
        createdAt: n.createdAt.toISOString(),
      },
    ];
  });

  return {
    slug,
    recipientName: String(meta.recipientName ?? ""),
    title: String(meta.title ?? "Tebrik Panosu"),
    occasion: String(meta.occasion ?? "birthday"),
    creatorName: String(meta.creatorName ?? ""),
    createdAt: boardLog.createdAt.toISOString(),
    expiresAt,
    notes,
  };
}

export async function addPublicBoardNote(
  slug: string,
  input: z.infer<typeof addNoteSchema>
): Promise<{ note?: PublicBoardNote; error?: string; status?: number }> {
  const board = await getPublicBoardBySlug(slug);
  if (!board) {
    return { error: "Tebrik panosu bulunamadı veya süresi dolmuş.", status: 404 };
  }
  if (board.notes.length >= 100) {
    return { error: "Bu panoya en fazla 100 tebrik notu eklenebilir.", status: 400 };
  }

  const created = await prisma.auditLog.create({
    data: {
      action: PUBLIC_NOTE_ACTION,
      entityType: PUBLIC_BOARD_ENTITY,
      entityId: slug,
      metadata: {
        authorName: input.authorName,
        relation: input.relation || "",
        message: input.message,
        emoji: input.emoji || "🎉",
        accent: input.accent || "cream",
      },
    },
  });

  return {
    note: {
      id: created.id,
      authorName: input.authorName,
      relation: input.relation || "",
      message: input.message,
      emoji: input.emoji || "🎉",
      accent: input.accent || "cream",
      createdAt: created.createdAt.toISOString(),
    },
  };
}
