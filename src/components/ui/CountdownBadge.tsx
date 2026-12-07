"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

interface CountdownBadgeProps {
  targetDate: string;
  label?: string;
}

export function CountdownBadge({ targetDate, label }: CountdownBadgeProps) {
  const { locale } = useI18n();
  const units =
    locale === "tr"
      ? { calc: "Hesaplanıyor...", now: "Zamanı geldi!", d: "gün", h: "sa", m: "dk" }
      : locale === "de"
        ? { calc: "Wird berechnet...", now: "Es ist soweit!", d: "T", h: "Std.", m: "Min." }
        : { calc: "Calculating...", now: "It's time!", d: "d", h: "h", m: "m" };

  const [text, setText] = useState<string>(units.calc);

  useEffect(() => {
    function compute() {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) {
        setText(units.now);
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      if (days > 0) {
        setText(`${days} ${units.d} ${hours} ${units.h}`);
      } else {
        setText(`${hours} ${units.h} ${minutes} ${units.m}`);
      }
    }
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, [targetDate, units.d, units.h, units.m, units.now]);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-altin-soft px-3 py-1 text-xs font-semibold text-bordo-dark border border-altin/40">
      <Clock className="h-3.5 w-3.5 text-altin-dark" />
      {label ? `${label}: ` : ""}
      {text}
    </span>
  );
}
