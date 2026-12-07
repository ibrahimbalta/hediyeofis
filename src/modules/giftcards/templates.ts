export interface GiftCardTemplate {
  id: string;
  name: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  accentClass: string;
}

export const GIFT_CARD_TEMPLATES: GiftCardTemplate[] = [
  {
    id: "klasik-bordo",
    name: "Klasik Bordo & Altın",
    bgClass: "bg-gradient-to-br from-[#541329] via-[#7B1738] to-[#3B0C1C]",
    borderClass: "border-[#D7B66D]/60",
    textClass: "text-white",
    accentClass: "text-[#F8E4B0]",
  },
  {
    id: "yilbasi",
    name: "Yılbaşı Işıltısı",
    bgClass: "bg-gradient-to-br from-[#7F1D1D] via-[#B91C1C] to-[#450A0A]",
    borderClass: "border-[#FDE68A]/70",
    textClass: "text-white",
    accentClass: "text-[#FDE68A]",
  },
  {
    id: "dogum-gunu",
    name: "Doğum Günü Kutlaması",
    bgClass: "bg-gradient-to-br from-[#701A75] via-[#A21CAF] to-[#C2410C]",
    borderClass: "border-[#FDE68A]/60",
    textClass: "text-white",
    accentClass: "text-[#FEF08A]",
  },
  {
    id: "bayram",
    name: "Zarif Bayram",
    bgClass: "bg-gradient-to-br from-[#3F2E1E] via-[#6B4E2E] to-[#2B1F14]",
    borderClass: "border-[#E6C981]/60",
    textClass: "text-[#FAF6EF]",
    accentClass: "text-[#F8E4B0]",
  },
  {
    id: "kurumsal",
    name: "Modern Kurumsal",
    bgClass: "bg-gradient-to-br from-[#0F2942] via-[#1E3A5F] to-[#0B1D30]",
    borderClass: "border-[#D7B66D]/50",
    textClass: "text-white",
    accentClass: "text-[#D7B66D]",
  },
  {
    id: "minimal",
    name: "Minimalist Krem",
    bgClass: "bg-[#FAF6EF]",
    borderClass: "border-[#7B1738]/30",
    textClass: "text-[#30232A]",
    accentClass: "text-[#7B1738]",
  },
];

export const GIFT_CARD_TEMPLATE_IDS = GIFT_CARD_TEMPLATES.map((t) => t.id);

export function getGiftCardTemplate(id?: string | null): GiftCardTemplate {
  return GIFT_CARD_TEMPLATES.find((t) => t.id === id) ?? GIFT_CARD_TEMPLATES[0];
}
