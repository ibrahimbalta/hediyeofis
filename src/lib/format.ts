export function formatDateTR(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeTR(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatBudgetTR(min: number, max: number, currency = "TRY"): string {
  const symbol = currency === "TRY" ? "TL" : currency;
  return `${min.toLocaleString("tr-TR")} - ${max.toLocaleString("tr-TR")} ${symbol}`;
}

export function getDaysRemaining(dateInput: string | Date): number {
  const target = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const diffMs = target.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export const EVENT_STATUS_LABELS: Record<
  string,
  { label: string; badgeClass: string }
> = {
  DRAFT: {
    label: "Taslak",
    badgeClass: "bg-krem-soft text-bordo border border-krem-border",
  },
  OPEN: {
    label: "Katılıma Açık",
    badgeClass: "bg-altin-soft text-altin-dark border border-altin/40",
  },
  DRAWN: {
    label: "Çekiliş Yapıldı",
    badgeClass: "bg-bordo text-white border border-bordo-dark",
  },
  COMPLETED: {
    label: "Tamamlandı",
    badgeClass: "bg-emerald-50 text-emerald-800 border border-emerald-200",
  },
  CANCELLED: {
    label: "İptal Edildi",
    badgeClass: "bg-red-50 text-red-700 border border-red-200",
  },
};
