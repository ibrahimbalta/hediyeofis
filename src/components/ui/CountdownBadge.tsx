"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownBadgeProps {
  targetDate: string;
  label?: string;
}

export function CountdownBadge({ targetDate, label }: CountdownBadgeProps) {
  const [text, setText] = useState<string>("Hesaplanıyor...");

  useEffect(() => {
    function compute() {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) {
        setText("Zamanı geldi!");
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      if (days > 0) {
        setText(`${days} gün ${hours} sa`);
      } else {
        setText(`${hours} sa ${minutes} dk`);
      }
    }
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, [targetDate]);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-altin-soft px-3 py-1 text-xs font-semibold text-bordo-dark border border-altin/40">
      <Clock className="h-3.5 w-3.5 text-altin-dark" />
      {label ? `${label}: ` : ""}
      {text}
    </span>
  );
}
