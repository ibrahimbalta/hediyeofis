import { NextRequest, NextResponse } from "next/server";
import { CommunityPostType, PostStatus } from "@prisma/client";
import { z } from "zod";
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
import { hasPermission } from "@/modules/rbac/permissions";
import { assertFeature, PlanLimitError } from "@/modules/billing/plans";

const postSchema = z
  .object({
    type: z.enum(["THANK_YOU", "MEMORY", "FEEDBACK"]),
    body: z
      .string()
      .trim()
      .min(3, "Paylaşım en az 3 karakter olmalıdır.")
      .max(1000, "Paylaşım en fazla 1000 karakter olabilir."),
    rating: z.number().int().min(1).max(5).optional(),
    isAnonymous: z.boolean().optional().default(false),
  })
  .refine((d) => d.type !== "FEEDBACK" || typeof d.rating === "number", {
    message: "Değerlendirme gönderirken 1-5 arası puan seçmelisiniz.",
    path: ["rating"],
  });

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, companyId: true, title: true, communityEnabled: true },
  });
  if (!event) return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  const canModerate = hasPermission(membership.role, "community.moderate");
  const canViewReports = hasPermission(membership.role, "reports.view");

  const publicPosts = await prisma.communityPost.findMany({
    where: {
      eventId: event.id,
      type: { in: [CommunityPostType.THANK_YOU, CommunityPostType.MEMORY] },
      ...(canModerate ? {} : { status: PostStatus.VISIBLE }),
    },
    include: { author: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  let feedbackSummary: {
    averageRating: number | null;
    count: number;
    items: Array<{
      id: string;
      rating: number | null;
      body: string;
      authorName: string | null;
      createdAt: Date;
    }>;
  } | null = null;

  if (canViewReports) {
    const feedbacks = await prisma.communityPost.findMany({
      where: { eventId: event.id, type: CommunityPostType.FEEDBACK },
      include: { author: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });
    const rated = feedbacks.filter((f) => typeof f.rating === "number");
    const avg =
      rated.length > 0
        ? Math.round((rated.reduce((sum, f) => sum + (f.rating ?? 0), 0) / rated.length) * 10) / 10
        : null;

    feedbackSummary = {
      averageRating: avg,
      count: feedbacks.length,
      items: feedbacks.map((f) => ({
        id: f.id,
        rating: f.rating,
        body: f.body,
        authorName: f.isAnonymous ? null : f.author.name,
        createdAt: f.createdAt,
      })),
    };
  }

  return NextResponse.json({
    communityEnabled: event.communityEnabled,
    canModerate,
    posts: publicPosts.map((p) => ({
      id: p.id,
      type: p.type,
      body: p.body,
      status: p.status,
      isAnonymous: p.isAnonymous,
      authorName: p.isAnonymous ? "Anonim Çalışan" : p.author.name,
      createdAt: p.createdAt,
    })),
    feedbackSummary,
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, companyId: true, communityEnabled: true },
  });
  if (!event) return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  if (!event.communityEnabled) {
    return NextResponse.json(
      { error: "Bu etkinlikte topluluk modülü aktif değil." },
      { status: 403 }
    );
  }

  try {
    await assertFeature(event.companyId, "community", "Hediye Ofis Topluluk");
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    throw error;
  }

  const rl = checkRateLimit(`community:${event.id}:${user.id}`, 10, 3_600_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const body = await request.json();
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Paylaşım geçersiz." },
      { status: 400 }
    );
  }

  const post = await prisma.communityPost.create({
    data: {
      companyId: event.companyId,
      eventId: event.id,
      authorId: user.id,
      type: parsed.data.type,
      body: parsed.data.body,
      rating: parsed.data.type === "FEEDBACK" ? parsed.data.rating : null,
      isAnonymous: parsed.data.isAnonymous,
    },
  });

  return NextResponse.json(
    { post, message: "Paylaşımınız kaydedildi!" },
    { status: 201 }
  );
}
