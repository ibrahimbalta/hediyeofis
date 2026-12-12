"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Gift, Heart, Lock, Palette, RotateCcw, Sparkles } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

export function HeroEnvelopeShowcase() {
  const { locale, t } = useI18n();
  const [stage, setStage] = useState<"sealed" | "opening" | "revealed">("sealed");
  const [hovered, setHovered] = useState(false);

  const env = t.landing.envelope;
  const openingLabel =
    locale === "en" ? "Opening..." : locale === "de" ? "Wird geöffnet..." : "Zarf Açılıyor...";
  const stripItems =
    locale === "en"
      ? [
          { top: "Seconds", sub: "Instant Draw" },
          { top: "100%", sub: "Secret Match" },
          { top: "GDPR", sub: "Full Isolation" },
        ]
      : locale === "de"
        ? [
            { top: "Sekunden", sub: "Sofort-Ziehung" },
            { top: "100%", sub: "Geheimes Match" },
            { top: "DSGVO", sub: "Volle Trennung" },
          ]
        : [
            { top: "Saniyeler", sub: "İçinde Çekiliş" },
            { top: "%100", sub: "Gizli Eşleşme" },
            { top: "KVKK", sub: "Tam İzolasyon" },
          ];

  function triggerPreviewOpen() {
    if (stage !== "sealed") return;
    setStage("opening");

    setTimeout(() => {
      setStage("revealed");
      if (
        typeof window !== "undefined" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { x: 0.72, y: 0.45 },
          colors: ["#D7B66D", "#F8E4B0", "#C52D49", "#7B1738", "#FAF6EF"],
        });
      }
    }, 820);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_60%_20%,rgba(215,182,109,0.28),transparent_58%),radial-gradient(circle_at_20%_85%,rgba(197,45,73,0.28),transparent_55%)] blur-xl"
      />

      {/* Floating Glass Micro-Badge (Desktop 3D depth accent) */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 4.4, ease: "easeInOut" }}
        className="hidden sm:flex absolute -top-4 -right-3 z-20 items-center gap-2 rounded-2xl border border-gold/50 bg-white/95 px-3.5 py-2 shadow-[0_12px_28px_rgba(84,19,41,0.14)] backdrop-blur-md"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-success-soft text-success">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <div className="leading-tight">
          <p className="text-[10px] font-bold text-primary-deep">
            {locale === "tr"
              ? "Ofis TV & Kargo Hazır"
              : locale === "de"
                ? "TV-Modus & Remote"
                : "TV Mode & Remote Ready"}
          </p>
          <p className="text-[9px] font-medium text-muted">
            {locale === "tr"
              ? "3 dakikada kurulum"
              : locale === "de"
                ? "Startklar in 3 Min."
                : "3-min HR setup"}
          </p>
        </div>
      </motion.div>

      <div className="relative rounded-[28px] border border-white/85 ring-1 ring-gold/35 bg-white/95 backdrop-blur-xl p-5 sm:p-7 shadow-[0_32px_80px_rgba(84,19,41,0.18),0_4px_16px_rgba(48,35,42,0.06)] lg:rotate-[1.6deg] lg:hover:rotate-0 transition-transform duration-500 ease-out">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              {env.demoBadge}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-semibold text-primary-deep border border-gold/40">
            <Lock className="h-3 w-3 text-gold-dark" />
            Zero-Knowledge
          </span>
        </div>

        <AnimatePresence mode="wait">
          {stage !== "revealed" ? (
            <motion.div
              key="sealed-demo"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl bg-gradient-to-b from-[#541329] via-[#7B1738] to-[#470E22] p-6 sm:p-7 text-center text-white border border-gold/30 space-y-6 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent"
              />

              <div className="relative mx-auto w-56 h-36 flex items-center justify-center">
                <motion.div
                  aria-hidden="true"
                  animate={
                    stage === "opening"
                      ? { opacity: [0, 1], scale: [0.6, 1.45] }
                      : { opacity: hovered ? 0.35 : 0.15, scale: 1 }
                  }
                  transition={{ duration: 0.7 }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(248,228,176,0.75)_0%,transparent_70%)] blur-xl"
                />

                <motion.div
                  animate={
                    stage === "opening"
                      ? { scale: [1, 1.06, 0.98], rotate: [0, -2.5, 2.5, 0] }
                      : { y: hovered ? -5 : 0 }
                  }
                  transition={
                    stage === "opening"
                      ? { duration: 0.75 }
                      : { type: "spring", stiffness: 250, damping: 18 }
                  }
                  className="relative w-full h-full rounded-2xl bg-background border-2 border-gold shadow-2xl overflow-hidden flex items-center justify-center"
                >
                  <motion.div
                    animate={
                      stage === "opening"
                        ? { rotateX: 175, opacity: 0.3 }
                        : { rotateX: hovered ? 24 : 0, opacity: 1 }
                    }
                    transition={{ duration: 0.55 }}
                    style={{ transformOrigin: "top center" }}
                    className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#f0e3ce] to-background border-b border-gold/60 [clip-path:polygon(0_0,100%_0,50%_100%)] z-10"
                  />
                  <motion.div
                    animate={
                      stage === "opening"
                        ? { scale: 1.55, opacity: 0 }
                        : { scale: hovered ? 1.08 : 1, opacity: 1 }
                    }
                    transition={{ duration: 0.4 }}
                    className="relative z-20 flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-[#F8E4B0] via-gold to-gold-dark text-primary-deep shadow-lg border-2 border-white"
                  >
                    <Gift className="h-6 w-6" />
                  </motion.div>
                </motion.div>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug">
                  {env.sealedTitle}
                </h2>
                <p className="text-xs text-white/75 max-w-xs mx-auto leading-relaxed">
                  {env.sealedSubtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={triggerPreviewOpen}
                disabled={stage === "opening"}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3D899] via-gold to-[#C8A14D] px-6 py-3 text-sm font-bold text-primary-deep shadow-[0_8px_24px_rgba(215,182,109,0.35)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {stage === "opening" ? openingLabel : env.openButton}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="revealed-demo"
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="rounded-2xl bg-surface p-6 text-foreground border-2 border-gold/60 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-[11px] font-bold text-primary-deep border border-gold/50">
                  <Sparkles className="h-3 w-3 text-gold-dark" />
                  {env.revealedLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setStage("sealed")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-primary cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {env.resetButton}
                </button>
              </div>

              <div className="text-center py-2 space-y-1">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
                  {env.samplePerson}
                </h3>
                <p className="text-xs text-muted">
                  {env.sampleRole} · {env.budgetLabel}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-background p-3 border border-border">
                  <div className="text-[10px] font-bold uppercase text-muted flex items-center gap-1">
                    <Heart className="h-3 w-3 text-accent" />
                    {env.hobbiesLabel}
                  </div>
                  <p className="mt-1 font-medium text-foreground">
                    {env.hobbies.join(", ")}
                  </p>
                </div>
                <div className="rounded-xl bg-background p-3 border border-border">
                  <div className="text-[10px] font-bold uppercase text-muted flex items-center gap-1">
                    <Palette className="h-3 w-3 text-gold-dark" />
                    {env.noteLabel}
                  </div>
                  <p className="mt-1 font-medium text-foreground">{env.sampleNote}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 pt-4 border-t border-border/70 grid grid-cols-3 divide-x divide-border/70 text-center">
          {stripItems.map((item, idx) => (
            <div key={item.sub} className="px-2">
              <div className={`text-sm font-bold tabular-nums ${idx === 1 ? "text-primary" : "text-primary-deep"}`}>
                {item.top}
              </div>
              <div className="text-[10px] font-medium text-muted mt-0.5">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
