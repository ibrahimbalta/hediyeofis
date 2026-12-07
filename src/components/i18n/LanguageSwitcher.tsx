"use client";

import { Globe } from "lucide-react";
import { useI18n } from "./I18nProvider";
import { LOCALE_META, SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({
  variant = "light",
  className,
}: {
  variant?: "dark" | "light";
  className?: string;
}) {
  const { locale, setLocale } = useI18n();

  return (
    <div
      role="group"
      aria-label="Dil seçimi / Language / Sprache"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl p-1 text-xs font-semibold",
        variant === "dark"
          ? "border border-white/15 bg-white/8 text-white/80 backdrop-blur-sm"
          : "border border-border bg-surface-muted/80 text-muted",
        className
      )}
    >
      <Globe
        className={cn(
          "h-3.5 w-3.5 mx-1 shrink-0",
          variant === "dark" ? "text-gold" : "text-primary"
        )}
      />
      {SUPPORTED_LOCALES.map((code: Locale) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            title={LOCALE_META[code].nativeLabel}
            aria-pressed={active}
            className={cn(
              "rounded-lg px-2 py-1 text-[11px] font-bold tracking-wide transition-colors cursor-pointer",
              active
                ? variant === "dark"
                  ? "bg-gold text-primary-deep shadow-sm"
                  : "bg-primary text-white shadow-sm"
                : variant === "dark"
                  ? "text-white/75 hover:text-white hover:bg-white/10"
                  : "text-muted hover:text-foreground hover:bg-surface"
            )}
          >
            {LOCALE_META[code].code}
          </button>
        );
      })}
    </div>
  );
}
