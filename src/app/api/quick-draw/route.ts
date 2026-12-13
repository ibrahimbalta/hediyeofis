import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  csrfErrorResponse,
  generateSecureToken,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { DrawAlgorithmError, generateSecretDraw } from "@/modules/draw/algorithm";

const quickDrawSchema = z.object({
  title: z.string().trim().max(80).optional().default("Hediye Çekilişi"),
  budgetText: z.string().trim().max(40).optional().default(""),
  names: z
    .array(z.string().trim().min(1, "İsim boş olamaz.").max(60))
    .min(3, "En az 3 katılımcı eklemelisiniz.")
    .max(50, "Ücretsiz hızlı çekilişte en fazla 50 katılımcı eklenebilir."),
  exclusions: z
    .array(z.object({ giver: z.string().trim(), receiver: z.string().trim() }))
    .optional()
    .default([]),
  hints: z
    .record(z.string().trim().max(60), z.string().trim().max(180))
    .optional()
    .default({}),
});

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const ip = getClientIp(request);
  const rl = checkRateLimit(`quick-draw:${ip}`, 5, 3_600_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await request.json();
    const parsed = quickDrawSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Çekiliş bilgileri geçersiz." },
        { status: 400 }
      );
    }

    const { title, budgetText, names, exclusions, hints } = parsed.data;

    // Ensure unique case-insensitive names
    const normMap = new Map<string, string>();
    for (const n of names) {
      const key = n.toLocaleLowerCase("tr-TR");
      if (normMap.has(key)) {
        return NextResponse.json(
          { error: `"${n}" ismi birden fazla kez girilmiş. Lütfen benzersiz isimler girin.` },
          { status: 400 }
        );
      }
      normMap.set(key, n);
    }

    const participantIds = Array.from(normMap.keys());
    const mappedExclusions = exclusions
      .map((e) => ({
        giverId: e.giver.toLocaleLowerCase("tr-TR"),
        receiverId: e.receiver.toLocaleLowerCase("tr-TR"),
      }))
      .filter((e) => normMap.has(e.giverId) && normMap.has(e.receiverId) && e.giverId !== e.receiverId);

    const drawResult = generateSecretDraw({
      participantIds,
      exclusions: mappedExclusions,
    });

    const salt = process.env.AUTH_SECRET || "hediyeofis-salt";
    const expiresAt = new Date(Date.now() + 30 * 86_400_000); // 30 gün
    const links: Array<{ name: string; url: string }> = [];

    const entryCreates = drawResult.assignments.map((pair) => {
      const token = generateSecureToken(24);
      const giverName = normMap.get(pair.giverId)!;
      const receiverName = normMap.get(pair.receiverId)!;
      links.push({ name: giverName, url: `/cekilis/${token}` });
      return {
        giverName,
        receiverName,
        tokenHash: sha256(token),
      };
    });

    const createdDraw = await prisma.quickDraw.create({
      data: {
        title: title || "Hediye Çekilişi",
        budgetText: budgetText || null,
        expiresAt,
        creatorIpHash: sha256(`${ip}:${salt}`),
        entries: {
          createMany: { data: entryCreates },
        },
      },
      select: { id: true },
    });

    // Zero-migration storage for optional participant gift hints
    const normalizedHints: Record<string, string> = {};
    for (const [rawName, rawHint] of Object.entries(hints)) {
      const key = rawName.trim().toLocaleLowerCase("tr-TR");
      const val = rawHint.trim().slice(0, 180);
      if (val && normMap.has(key)) {
        normalizedHints[key] = val;
      }
    }
    if (Object.keys(normalizedHints).length > 0) {
      await prisma.auditLog.create({
        data: {
          action: "QUICK_DRAW_HINTS",
          entityType: "QuickDraw",
          entityId: createdDraw.id,
          metadata: { hints: normalizedHints },
        },
      });
    }

    // Sort links alphabetically by giver name so order never leaks anything
    links.sort((a, b) => a.name.localeCompare(b.name, "tr"));

    return NextResponse.json(
      {
        title: title || "Hediye Çekilişi",
        expiresAt,
        links,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof DrawAlgorithmError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("[Quick Draw Error]", error);
    return NextResponse.json(
      { error: "Hızlı çekiliş oluşturulurken hata oluştu." },
      { status: 500 }
    );
  }
}
