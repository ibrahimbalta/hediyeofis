import { NextRequest, NextResponse } from "next/server";
import { PostStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
} from "@/lib/session";
import { csrfErrorResponse, verifyCsrfOrigin } from "@/lib/security";

const modSchema = z.object({
  status: z.enum(["VISIBLE", "HIDDEN"]),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ eventId: string; postId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId, postId } = await context.params;
  const post = await prisma.communityPost.findFirst({
    where: { id: postId, eventId },
    select: { id: true, companyId: true },
  });
  if (!post) return NextResponse.json({ error: "Paylaşım bulunamadı." }, { status: 404 });

  const mod = await requireCompanyPermission(user.id, post.companyId, "community.moderate");
  if (!mod) return forbiddenResponse();

  const body = await request.json();
  const parsed = modSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz durum." }, { status: 400 });
  }

  const updated = await prisma.communityPost.update({
    where: { id: post.id },
    data: { status: parsed.data.status as PostStatus },
  });

  return NextResponse.json({ post: updated });
}
