import { describe, expect, it } from "vitest";
import { generateRuleBasedSuggestions } from "@/modules/suggestions";

describe("Hediye Ofis — Hediye Öneri Asistanı (Faz 3)", () => {
  it("Hobiler ve istenen hediyelere göre puanlar, bütçe ve sevmediği ürünleri filtreler", () => {
    const res = generateRuleBasedSuggestions(
      {
        hobbies: "Kahve demleme, kitap okuma",
        interests: "Masa oyunları",
        favoriteColors: "Bordo, krem",
        desiredGifts: "Filtre kahve seti veya roman",
        dislikedGifts: "Kokulu mum, parfüm, çikolata",
      },
      { minBudget: 250, maxBudget: 800 }
    );

    expect(res.provider).toBe("rule-based");
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items.length).toBeLessThanOrEqual(6);
    expect(res.colorHint).toContain("Bordo");

    // Must not suggest disliked items (mum / parfum / cikolata)
    for (const item of res.items) {
      expect(item.id).not.toBe("soya-mumu");
      expect(item.id).not.toBe("oda-kokusu");
      expect(item.id).not.toBe("el-yapimi-cikolata");
      expect(item.generic).toBe(false);
    }
  });

  it("Tercih boşsa bütçeye uygun genel öneriler döndürür (generic: true)", () => {
    const res = generateRuleBasedSuggestions(null, { minBudget: 300, maxBudget: 700 });
    expect(res.items.length).toBe(4);
    expect(res.items.every((i) => i.generic)).toBe(true);
  });
});
