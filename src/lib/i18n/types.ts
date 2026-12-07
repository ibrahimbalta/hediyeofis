export type Locale = "tr" | "en" | "de";

export const DEFAULT_LOCALE: Locale = "tr";
export const LOCALE_COOKIE = "ho_locale";
export const SUPPORTED_LOCALES: Locale[] = ["tr", "en", "de"];

export const LOCALE_META: Record<
  Locale,
  { code: string; label: string; nativeLabel: string; intl: string }
> = {
  tr: { code: "TR", label: "Türkçe", nativeLabel: "Türkçe", intl: "tr-TR" },
  en: { code: "EN", label: "English", nativeLabel: "English", intl: "en-US" },
  de: { code: "DE", label: "Deutsch", nativeLabel: "Deutsch", intl: "de-DE" },
};

export function normalizeLocale(input?: string | null): Locale {
  if (!input) return DEFAULT_LOCALE;
  const lower = input.toLowerCase().slice(0, 2);
  if (lower === "en" || lower === "de" || lower === "tr") {
    return lower;
  }
  return DEFAULT_LOCALE;
}
