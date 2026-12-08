import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/security";
import { getSessionUser, unauthorizedResponse } from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const rl = checkRateLimit(`export:${user.id}`, 5, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  const [wishlists, posts, notifications] = await Promise.all([
    prisma.wishlist.findMany({
      where: { userId: user.id },
      select: {
        eventId: true,
        hobbies: true,
        interests: true,
        favoriteColors: true,
        desiredGifts: true,
        dislikedGifts: true,
        giftNote: true,
        updatedAt: true,
      },
    }),
    prisma.communityPost.findMany({
      where: { authorId: user.id },
      select: { eventId: true, type: true, body: true, rating: true, isAnonymous: true, createdAt: true },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      select: { type: true, title: true, message: true, isRead: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  return new NextResponse(
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile: {
          id: user.id,
          name: user.name,
          email: user.email,
          department: user.department,
          jobTitle: user.jobTitle,
          kvkkConsentAt: user.kvkkConsentAt,
          createdAt: user.createdAt,
        },
        memberships: user.memberships.map((m) => ({
          companyName: m.company.name,
          role: m.role,
          joinedAt: m.joinedAt,
        })),
        wishlists,
        communityPosts: posts,
        notifications,
      },
      null,
      2
    ),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="surprillo-my-data.json"',
        "Cache-Control": "no-store",
      },
    }
  );
}
