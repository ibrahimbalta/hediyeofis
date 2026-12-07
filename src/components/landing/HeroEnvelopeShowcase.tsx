"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Gift,
  Heart,
  Lock,
  Palette,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export function HeroEnvelopeShowcase() {
  const [stage, setStage] = useState<"sealed" | "opening" | "revealed">("sealed");
  const [hovered, setHovered] = useState(false);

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
      {/* Ambient champagne halo behind stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_60%_20%,rgba(215,182,109,0.28),transparent_58%),radial-gradient(circle_at_20%_85%,rgba(197,45,73,0.28),transparent_55%)] blur-xl"
      />

      <div className="relative rounded-[28px] border border-gold/35 bg-[#360B1B]/90 backdrop-blur-xl p-5 sm:p-7 shadow-[0_24px_80px_rgba(12,2,6,0.55)]">
        {/* Top Interactive Status Bar */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold/90">
              İnteraktif Zarf Önizlemesi
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-medium text-white/80 border border-white/12">
            <Lock className="h-3 w-3 text-gold" />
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
              {/* Gold hairline shimmer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent"
              />

              {/* 3D Interactive Envelope */}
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
                  {/* Flap */}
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
                  {/* Gold Wax Seal */}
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
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
                  Yılbaşı Hediyeleşmesi
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug">
                  Senin için küçük bir sürprizimiz var!
                </h2>
                <p className="text-xs text-white/75 max-w-xs mx-auto leading-relaxed">
                  Çalışanlarınızın yaşayacağı heyecanı hemen şimdi deneyimlemek için
                  aşağıdaki butona dokunun.
                </p>
              </div>

              <button
                type="button"
                onClick={triggerPreviewOpen}
                disabled={stage === "opening"}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3D899] via-gold to-[#C8A14D] px-6 py-3 text-sm font-bold text-primary-deep shadow-[0_8px_24px_rgba(215,182,109,0.35)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {stage === "opening" ? "Zarf Açılıyor..." : "Zarfı Önizle"}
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
                  Örnek Deneyim Önizlemesi
                </span>
                <button
                  type="button"
                  onClick={() => setStage("sealed")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-primary cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tekrar Kapat
                </button>
              </div>

              <div className="text-center py-2 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Bu yıl hediyeni sen alıyorsun!
                </p>
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
                  Örnek Çalışma Arkadaşın
                </h3>
                <p className="text-xs text-muted">Ürün Tasarımı Ekibi · Bütçe: 500 - 1.000 TL</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-background p-3 border border-border">
                  <div className="text-[10px] font-bold uppercase text-muted flex items-center gap-1">
                    <Heart className="h-3 w-3 text-accent" />
                    Hobiler
                  </div>
                  <p className="mt-1 font-medium text-foreground">
                    3. nesil kahve, minimalist defterler, plak
                  </p>
                </div>
                <div className="rounded-xl bg-background p-3 border border-border">
                  <div className="text-[10px] font-bold uppercase text-muted flex items-center gap-1">
                    <Palette className="h-3 w-3 text-gold-dark" />
                    Sevdiği Renkler
                  </div>
                  <p className="mt-1 font-medium text-foreground">
                    Bordo, antrasit, sıcak krem
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-center text-muted pt-1">
                Gerçek etkinliklerde bu alan yalnızca kriptografik eşleşmenizin gerçek
                tercihlerini gösterir.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Precision Enterprise Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-white/6 border border-white/10 p-3">
            <div className="text-sm font-bold text-gold">Saniyeler</div>
            <div className="text-[10px] text-white/70">İçinde Çekiliş</div>
          </div>
          <div className="rounded-xl bg-white/6 border border-white/10 p-3">
            <div className="text-sm font-bold text-white tabular-nums">%100</div>
            <div className="text-[10px] text-white/70">Gizli Eşleşme</div>
          </div>
          <div className="rounded-xl bg-white/6 border border-white/10 p-3">
            <div className="text-sm font-bold text-gold tabular-nums">KVKK</div>
            <div className="text-[10px] text-white/70">Tam İzolasyon</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
