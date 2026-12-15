import { describe, expect, it } from "vitest";
import {
  DEFAULT_COMPANY_GIFT_OPTIONS,
  escapeCsvCell,
  eventModeConfigSchema,
  giftChoiceSubmitSchema,
} from "@/lib/event-modes";

describe("Event Gifting Models (Zero-Migration)", () => {
  it("validates COMPANY_GIFT config with default options", () => {
    const parsed = eventModeConfigSchema.safeParse({
      mode: "COMPANY_GIFT",
      giftOptions: DEFAULT_COMPANY_GIFT_OPTIONS.tr,
      allowDeliveryNote: true,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.mode).toBe("COMPANY_GIFT");
      expect(parsed.data.giftOptions.length).toBe(4);
    }
  });

  it("validates TEAM_CELEBRATION config", () => {
    const parsed = eventModeConfigSchema.safeParse({
      mode: "TEAM_CELEBRATION",
      honoreeName: "Zeynep Yılmaz",
      celebrationNote: "5. İş Yıldönümü!",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.honoreeName).toBe("Zeynep Yılmaz");
    }
  });

  it("rejects empty optionId on employee gift choice submission", () => {
    const parsed = giftChoiceSubmitSchema.safeParse({ optionId: "", note: "M" });
    expect(parsed.success).toBe(false);
  });

  it("neutralizes CSV formula injection payloads in HR order export", () => {
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe(`"'=CMD|' /C calc'!A0"`);
    expect(escapeCsvCell("+SUM(A1:A2)")).toBe(`"'+SUM(A1:A2)"`);
    expect(escapeCsvCell("@HYPERLINK")).toBe(`"'@HYPERLINK"`);
    expect(escapeCsvCell(`M beden "özel"`)).toBe(`"M beden ""özel"""`);
  });
});
