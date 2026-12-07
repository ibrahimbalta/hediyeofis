import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import { assertFeature, PlanLimitError } from "@/modules/billing/plans";
import { ruleBasedSuggestionProvider } from "@/modules/suggestions";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { eventId } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, companyId: true, minBudget: true, maxBudget: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Etkinlik bulunamadı." }, { status: 404 });
  }

  const membership = await verifyCompanyMembership(user.id, event.companyId);
  if (!membership) return forbiddenResponse();

  // Only the authenticated giver of an assignment in this event can get suggestions
  const assignment = await prisma.assignment.findUnique({
    where: { eventId_giverId: { eventId: event.id, giverId: user.id } },
    select: { receiverId: true },
  });
  if (!assignment) {
    return forbiddenResponse("Bu etkinlikte hediye alacağınız bir eşleşme bulunmuyor.");
  }

  try {
    await assertFeature(event.companyId, "suggestions", "Hediye Öneri Asistanı");
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    throw error;
  }

  const wishlist = await prisma.wishlist.findUnique({
    where: { eventId_userId: { eventId: event.id, userId: assignment.receiverId } },
    select: {
      hobbies: true,
      interests: true,
      favoriteColors: true,
      desiredGifts: true,
      dislikedGifts: true,
      giftNote: true,
    },
  });

  const result = await ruleBasedSuggestionProvider.suggest(wishlist, {
    minBudget: event.minBudget,
    maxBudget: event.maxBudget,
  });

  return NextResponse.json(result);
}
