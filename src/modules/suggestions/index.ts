import { GIFT_CATALOG, type CatalogItem } from "./catalog";
import { extractMatchedTags } from "./keywords";

export interface WishlistInput {
  hobbies?: string | null;
  interests?: string | null;
  favoriteColors?: string | null;
  desiredGifts?: string | null;
  dislikedGifts?: string | null;
  giftNote?: string | null;
}

export interface SuggestionItem {
  id: string;
  title: string;
  description: string;
  minPrice: number;
  maxPrice: number;
  matchedTags: string[];
  colorHint?: string;
  generic: boolean;
}

export interface SuggestionResult {
  provider: "rule-based";
  items: SuggestionItem[];
  colorHint?: string;
}

/**
 * Extension point for an optional future AI suggestion provider.
 * Currently only RuleBasedSuggestionProvider is implemented (no AI calls).
 */
export interface SuggestionProvider {
  readonly id: string;
  suggest(
    wishlist: WishlistInput | null,
    budget: { minBudget: number; maxBudget: number }
  ): Promise<SuggestionResult> | SuggestionResult;
}

function overlapsBudget(
  item: CatalogItem,
  budget: { minBudget: number; maxBudget: number }
): boolean {
  // Allow slight flexibility (±15%) so tight ranges still find helpful picks
  const lo = Math.max(0, Math.floor(budget.minBudget * 0.85));
  const hi = Math.ceil(budget.maxBudget * 1.15);
  return item.maxPrice >= lo && item.minPrice <= hi;
}

export function generateRuleBasedSuggestions(
  wishlist: WishlistInput | null,
  budget: { minBudget: number; maxBudget: number }
): SuggestionResult {
  const hobbyInterestTags = new Set<string>([
    ...extractMatchedTags(wishlist?.hobbies),
    ...extractMatchedTags(wishlist?.interests),
    ...extractMatchedTags(wishlist?.giftNote),
  ]);
  const desiredTags = extractMatchedTags(wishlist?.desiredGifts);
  const dislikedTags = extractMatchedTags(wishlist?.dislikedGifts);

  const colorHint = wishlist?.favoriteColors?.trim()
    ? `Renk ipucu: ${wishlist.favoriteColors.trim()}`
    : undefined;

  const eligible = GIFT_CATALOG.filter((item) => {
    if (!overlapsBudget(item, budget)) return false;
    // Exclude any item whose tags hit dislikedGifts
    if (item.tags.some((t) => dislikedTags.has(t))) return false;
    return true;
  });

  const scored = eligible
    .map((item) => {
      let score = 0;
      const matched: string[] = [];
      for (const tag of item.tags) {
        let hit = false;
        if (hobbyInterestTags.has(tag)) {
          score += 1;
          hit = true;
        }
        if (desiredTags.has(tag)) {
          score += 2;
          hit = true;
        }
        if (hit) matched.push(tag);
      }
      return { item, score, matched };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    return {
      provider: "rule-based",
      colorHint,
      items: scored.slice(0, 6).map(({ item, matched }) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        minPrice: item.minPrice,
        maxPrice: item.maxPrice,
        matchedTags: matched,
        colorHint,
        generic: false,
      })),
    };
  }

  // Fallback: 4 budget-fitting generic office/lifestyle gifts (still respecting dislikes)
  const genericPool = eligible.length > 0 ? eligible : GIFT_CATALOG.filter((i) => !i.tags.some((t) => dislikedTags.has(t)));
  return {
    provider: "rule-based",
    colorHint,
    items: genericPool.slice(0, 4).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      minPrice: item.minPrice,
      maxPrice: item.maxPrice,
      matchedTags: [],
      colorHint,
      generic: true,
    })),
  };
}

export const ruleBasedSuggestionProvider: SuggestionProvider = {
  id: "rule-based",
  suggest: (wishlist, budget) => generateRuleBasedSuggestions(wishlist, budget),
};
