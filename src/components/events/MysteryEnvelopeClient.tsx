"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  Heart,
  Loader2,
  Lock,
  Palette,
  Sparkles,
  ThumbsDown,
} from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBudgetTR, formatDateTR } from "@/lib/format";
import { getEventTheme } from "@/modules/events/themes";

interface AssignmentData {
  event: {
    id: string;
    title: string;
    eventDate: string;
    minBudget: number;
    maxBudget: number;
    currency: string;
    status: string;
  };
  assignment: {
    id: string;
    revealedAt: string | null;
    giftDelivered: boolean;
    receiver: {
      id: string;
      name: string;
      department: string | null;
      jobTitle: string | null;
    };
  } | null;
  receiverWishlist: {
    hobbies: string | null;
    interests: string | null;
    favoriteColors: string | null;
    desiredGifts: string | null;
    dislikedGifts: string | null;
    giftNote: string | null;
  } | null;
}

const AMBIENT_PARTICLES = [
  { top: "14%", left: "12%", delay: 0, size: 6 },
  { top: "24%", left: "84%", delay: 0.6, size: 8 },
  { top: "68%", left: "16%", delay: 1.1, size: 5 },
  { top: "76%", left: "82%", delay: 0.3, size: 7 },
  { top: "42%", left: "90%", delay: 0.9, size: 5 },
  { top: "38%", left: "8%", delay: 1.4, size: 6 },
];

export function MysteryEnvelopeClient({
  eventId,
  eventTitle,
  eventType,
}: {
  eventId: string;
  eventTitle: string;
  eventType?: string;
}) {
  const theme = getEventTheme(eventType);
  const [stage, setStage] = useState<"sealed" | "opening" | "revealed">("sealed");
  const [data, setData] = useState<AssignmentData | null>(null);
  const [error, setError] = useState<string | null>(null);

  function fireCelebrationConfetti() {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const colors = ["#7B1738", "#C52D49", "#D7B66D", "#FAF6EF", "#EAD296"];
    confetti({
      particleCount: 95,
      spread: 78,
      origin: { y: 0.56 },
      colors,
    });
    setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 58,
        origin: { x: 0.12, y: 0.64 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 58,
        origin: { x: 0.88, y: 0.64 },
        colors,
      });
    }, 280);
  }

  /**
   * Security invariant:
   * Match data is ONLY requested from the authenticated server API when the user
   * explicitly clicks "Zarfı Aç" — never preloaded into the DOM beforehand.
   */
  async function handleOpenEnvelope() {
    if (stage !== "sealed") return;
    setError(null);
    setStage("opening");

    try {
      const [res] = await Promise.all([
        fetch(`/api/events/${eventId}/my-assignment`, { cache: "no-store" }),
        new Promise((resolve) => setTimeout(resolve, 1150)),
      ]);

      const json = (await res.json()) as AssignmentData & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Eşleşme bilgisi alınamadı.");
      }
      if (!json.assignment) {
        throw new Error("Bu etkinlikte size ait bir çekiliş eşleşmesi bulunamadı.");
      }

      // Mark revealed timestamp in PostgreSQL
      fetch(`/api/events/${eventId}/my-assignment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markRevealed: true }),
      }).catch(() => undefined);

      setData(json);
      setStage("revealed");
      fireCelebrationConfetti();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu.");
      setStage("sealed");
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/etkinlikler/${eventId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Etkinliğe Dön
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <Lock className="h-3.5 w-3.5 text-success" />
          Yalnızca sana özel
        </span>
      </div>

      {error && (
        <div className="rounded-2xl border border-error/30 bg-error-soft px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      <AnimatePresence mode="wait">
        {stage !== "revealed" ? (
          <motion.div
            key="envelope-stage"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className={`relative overflow-hidden rounded-3xl bg-gradient-to-b ${theme.envelopeGradient} p-8 sm:p-14 text-center text-white shadow-2xl border border-gold/40 space-y-9`}
          >
            {/* Subtle ambient gold particles */}
            {AMBIENT_PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                style={{
                  top: p.top,
                  left: p.left,
                  width: p.size,
                  height: p.size,
                }}
                animate={{
                  y: [0, -10, 0],
                  opacity: [0.25, 0.75, 0.25],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 3.6 + idx * 0.4,
                  delay: p.delay,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute rounded-full bg-gold"
              />
            ))}

            {/* Header Copy */}
            <div className="relative z-10 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                {eventTitle}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold leading-tight">
                Senin için küçük bir sürprizimiz var!
              </h1>
              <p className="text-sm text-white/80 max-w-md mx-auto leading-relaxed">
                Gizli çekiliş tamamlandı. Altın mühürlü zarfı açarak bu yıl kime
                hediye alacağını ve hediye tercihlerini öğren.
              </p>
            </div>

            {/* Luxury Interactive Envelope */}
            <div className="relative z-10 mx-auto w-68 sm:w-76 h-48 flex items-center justify-center">
              {/* Golden light bloom emerging on open */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={
                  stage === "opening"
                    ? { opacity: [0, 0.95, 1], scale: [0.6, 1.35, 1.5] }
                    : { opacity: 0, scale: 0.5 }
                }
                transition={{ duration: 0.9 }}
                className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(215,182,109,0.75)_0%,rgba(215,182,109,0)_70%)] blur-xl"
              />

              <motion.div
                animate={
                  stage === "opening"
                    ? {
                        scale: [1, 1.05, 0.99, 1.04],
                        rotate: [0, -2.5, 2.5, 0],
                      }
                    : { y: [0, -5, 0] }
                }
                transition={
                  stage === "opening"
                    ? { duration: 1.05 }
                    : { repeat: Infinity, duration: 3.4, ease: "easeInOut" }
                }
                className="relative w-full h-full rounded-2xl bg-background border-2 border-gold shadow-2xl overflow-hidden flex items-center justify-center"
              >
                {/* Inner letter card rising */}
                <motion.div
                  initial={{ y: 24, opacity: 0 }}
                  animate={
                    stage === "opening"
                      ? { y: -14, opacity: 1 }
                      : { y: 24, opacity: 0 }
                  }
                  transition={{ delay: 0.35, duration: 0.6 }}
                  className="absolute inset-x-6 top-6 bottom-6 rounded-xl bg-surface border border-gold/60 shadow-md flex items-center justify-center"
                >
                  <Sparkles className="h-7 w-7 text-gold-dark" />
                </motion.div>

                {/* Top Triangular Flap */}
                <motion.div
                  animate={
                    stage === "opening"
                      ? { rotateX: 175, opacity: 0.35 }
                      : { rotateX: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.65, ease: "easeInOut" }}
                  style={{ transformOrigin: "top center" }}
                  className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#f2e7d5] to-background border-b border-gold/60 [clip-path:polygon(0_0,100%_0,50%_100%)] z-20"
                />

                {/* Wax Champagne Gold Seal with Hediye Ofis Emblem */}
                <motion.div
                  animate={
                    stage === "opening"
                      ? { scale: 1.6, opacity: 0 }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.45 }}
                  className={`relative z-30 flex h-18 w-18 items-center justify-center rounded-full bg-gradient-to-br ${theme.sealGradient} shadow-lg border-2 border-white p-1.5`}
                >
                  <LogoMark size={44} />
                </motion.div>
              </motion.div>
            </div>

            {/* CTA Button */}
            <div className="relative z-10">
              <Button
                variant="gold"
                size="lg"
                disabled={stage === "opening"}
                onClick={handleOpenEnvelope}
                className="px-9 py-3.5 h-auto text-base shadow-xl"
              >
                {stage === "opening" ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Zarf Açılıyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Zarfı Aç
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        ) : data?.assignment ? (
          <motion.div
            key="reveal-stage"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 210, damping: 22 }}
            className="gold-ring rounded-3xl bg-surface p-6 sm:p-10 border-2 border-gold/60 space-y-7"
          >
            {/* Celebration Header */}
            <div className="text-center space-y-4">
              <Badge variant="gold" className="px-3.5 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                {theme.revealHeadline}
              </Badge>

              <div className="flex flex-col items-center gap-3">
                <Avatar
                  name={data.assignment.receiver.name}
                  size="xl"
                  variant="burgundy"
                />
                <div>
                  <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-primary-deep">
                    {data.assignment.receiver.name}
                  </h1>
                  {(data.assignment.receiver.department ||
                    data.assignment.receiver.jobTitle) && (
                    <p className="text-sm text-muted mt-1">
                      {[
                        data.assignment.receiver.department,
                        data.assignment.receiver.jobTitle,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Badge variant="default" className="px-3 py-1">
                  Bütçe:{" "}
                  {formatBudgetTR(
                    data.event.minBudget,
                    data.event.maxBudget,
                    data.event.currency
                  )}
                </Badge>
                <Badge variant="gold" className="px-3 py-1">
                  Teslim Günü: {formatDateTR(data.event.eventDate)}
                </Badge>
              </div>
            </div>

            {/* Staggered Wishlist Details */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl bg-background p-5 sm:p-6 border border-border space-y-4"
            >
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Heart className="h-4 w-4 text-accent" />
                {data.assignment.receiver.name.split(" ")[0]}&apos;in Hediye Tercihleri
              </h2>

              {data.receiverWishlist ? (
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  {data.receiverWishlist.hobbies && (
                    <div className="rounded-xl bg-surface p-3.5 border border-border">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted mb-1">
                        Hobiler
                      </div>
                      <p className="text-foreground">{data.receiverWishlist.hobbies}</p>
                    </div>
                  )}
                  {data.receiverWishlist.interests && (
                    <div className="rounded-xl bg-surface p-3.5 border border-border">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted mb-1">
                        İlgi Alanları
                      </div>
                      <p className="text-foreground">{data.receiverWishlist.interests}</p>
                    </div>
                  )}
                  {data.receiverWishlist.favoriteColors && (
                    <div className="rounded-xl bg-surface p-3.5 border border-border">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted mb-1 flex items-center gap-1">
                        <Palette className="h-3.5 w-3.5 text-gold-dark" />
                        Sevdiği Renkler
                      </div>
                      <p className="text-foreground">
                        {data.receiverWishlist.favoriteColors}
                      </p>
                    </div>
                  )}
                  {data.receiverWishlist.desiredGifts && (
                    <div className="rounded-xl bg-surface p-3.5 border border-border">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-success mb-1">
                        Hediye Önerileri
                      </div>
                      <p className="text-foreground">
                        {data.receiverWishlist.desiredGifts}
                      </p>
                    </div>
                  )}
                  {data.receiverWishlist.dislikedGifts && (
                    <div className="rounded-xl bg-error-soft p-3.5 border border-error/25 sm:col-span-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-error mb-1 flex items-center gap-1">
                        <ThumbsDown className="h-3.5 w-3.5" />
                        Sevmediği Hediyeler / Alerjiler
                      </div>
                      <p className="text-foreground">
                        {data.receiverWishlist.dislikedGifts}
                      </p>
                    </div>
                  )}
                  {data.receiverWishlist.giftNote && (
                    <div className="rounded-xl bg-gold-soft/70 p-3.5 border border-gold/45 sm:col-span-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-primary-deep mb-1">
                        Hediye Notu
                      </div>
                      <p className="text-foreground italic">
                        &ldquo;{data.receiverWishlist.giftNote}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Çalışma arkadaşın henüz hediye tercihlerini doldurmamış. Daha sonra
                  tekrar kontrol edebilirsin.
                </p>
              )}
            </motion.div>

            {/* Footer Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-border">
              <p className="text-xs text-muted">
                Bu sonuca dilediğin zaman &ldquo;Hediye Sonucum&rdquo; sayfasından
                tekrar ulaşabilirsin.
              </p>
              <Link
                href={`/etkinlikler/${eventId}/sonuc`}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep transition-colors shrink-0"
              >
                Hediye Sonucuma Git
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
