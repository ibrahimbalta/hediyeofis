"use client";

import { useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { Gift, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";

export function QuickDrawRevealClient({ token }: { token: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    title: string;
    budgetText: string | null;
    giverName: string;
    receiverName: string;
    receiverHint?: string | null;
  } | null>(null);

  async function reveal() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/quick-draw/reveal/${encodeURIComponent(token)}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Bağlantı geçersiz.");
        return;
      }
      setResult(json);
      if (
        typeof window !== "undefined" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        confetti({
          particleCount: 80,
          spread: 75,
          colors: ["#7B1738", "#C52D49", "#D7B66D", "#FAF6EF"],
        });
      }
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="gold-ring rounded-3xl bg-surface p-8 sm:p-10 text-center space-y-5 border-2 border-gold/60">
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
          {result.title}
        </p>
        <p className="text-sm text-muted">
          Merhaba <strong>{result.giverName}</strong>, hediye alacağın kişi:
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
          {result.receiverName}
        </h1>
        {result.budgetText && (
          <p className="text-xs font-semibold text-primary bg-gold-soft inline-block px-3 py-1 rounded-full">
            Bütçe: {result.budgetText}
          </p>
        )}
        {result.receiverHint && (
          <div className="mx-auto max-w-md rounded-2xl border border-gold/50 bg-gold-soft/40 px-4 py-3 text-left space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gold-dark flex items-center gap-1.5">
              <Gift className="h-3.5 w-3.5 text-primary" />
              Hediye İpucu
            </p>
            <p className="text-sm text-foreground leading-relaxed">
              {result.receiverHint}
            </p>
          </div>
        )}
        <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/birlikte-kutla"
            className="text-xs font-semibold text-primary-deep hover:underline"
          >
            Mühürlü Tebrik Zarfı Oluştur →
          </Link>
          <span className="hidden sm:inline text-border">·</span>
          <Link
            href="/kayit"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Şirketiniz için Surprillo&apos;yu keşfedin →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-gradient-to-b from-primary-deep via-primary to-primary-deep p-8 sm:p-12 text-center text-white space-y-6 shadow-2xl border border-gold/40">
      <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-gold p-1.5 shadow-lg">
        <LogoMark size={44} />
      </div>
      <div className="space-y-2">
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold">
          Senin için küçük bir sürprizimiz var!
        </h1>
        <p className="text-sm text-white/80">
          Kime hediye alacağını görmek için zarfı aç.
        </p>
      </div>
      {error && (
        <p className="rounded-xl bg-error/20 border border-error/40 px-4 py-2 text-xs text-white">
          {error}
        </p>
      )}
      <Button variant="gold" size="lg" loading={loading} onClick={reveal}>
        <Sparkles className="h-4 w-4" />
        Zarfı Aç
      </Button>
    </div>
  );
}
