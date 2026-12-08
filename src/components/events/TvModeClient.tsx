"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Gift,
  Heart,
  Lock,
  Mail,
  Maximize2,
  Minimize2,
  Shuffle,
  Sparkles,
  Tv,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/i18n/I18nProvider";

interface TvEventData {
  event: {
    id: string;
    companyName: string;
    title: string;
    eventDate: string;
    drawDate: string;
    minBudget: number;
    maxBudget: number;
    currency: string;
    status: string;
  };
  isAdmin: boolean;
  stats: {
    totalCompanyMembers: number;
    joinedCount: number;
    wishlistCount: number;
    revealedCount: number;
    deliveredCount: number;
  };
  participants: Array<{
    userId: string;
    name: string;
    department: string | null;
    status: string;
    hasWishlist: boolean;
  }>;
}

function splitCountdown(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { diff, days, hours, minutes, seconds };
}

export function TvModeClient({ eventId }: { eventId: string }) {
  const { locale, t } = useI18n();
  const [data, setData] = useState<TvEventData | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [countdownNum, setCountdownNum] = useState<number | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [clock, setClock] = useState({ diff: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });

  const c =
    locale === "tr"
      ? {
          tvBadge: "OFİS TV / BÜYÜK EKRAN MODU",
          exit: "Panel'e Dön",
          fullscreen: "Tam Ekran",
          exitFs: "Tam Ekrandan Çık",
          privacy: "Zero-Knowledge · Eşleşmeler Ekranda Gizlidir",
          liveSync: "Canlı Güncelleniyor",
          untilDraw: "GİZLİ ÇEKİLİŞE KALAN SÜRE",
          untilGift: "HEDİYE TESLİM GÜNÜNE KALAN SÜRE",
          days: "GÜN",
          hours: "SAAT",
          mins: "DAKİKA",
          secs: "SANİYE",
          joined: "Katılan Çalışan",
          wishlists: "Tercih Hazır",
          opened: "Açılan Zarf",
          delivered: "Teslim Edilen",
          startLiveDraw: "Canlı Çekilişi Başlat!",
          drawnHeadline: "Gizli Eşleşmeler Kilitlendi!",
          drawnSub: "Herkes telefonundan veya bilgisayarından Surprillo'ya girip altın mühürlü zarfını açabilir.",
          wallTitle: "Katılımcı Duvarı",
          wishlistReady: "Tercih Hazır",
          loading: "TV ekranı hazırlanıyor...",
          errDraw: "Çekiliş başlatılamadı.",
        }
      : locale === "de"
        ? {
            tvBadge: "BÜRO-TV / GROSSBILDSCHIRM-MODUS",
            exit: "Zurück",
            fullscreen: "Vollbild",
            exitFs: "Vollbild beenden",
            privacy: "Zero-Knowledge · Zuordnungen bleiben geheim",
            liveSync: "Live-Aktualisierung",
            untilDraw: "COUNTDOWN BIS ZUR AUSLOSUNG",
            untilGift: "COUNTDOWN BIS ZUM GESCHENKETAG",
            days: "TAGE",
            hours: "STD.",
            mins: "MIN.",
            secs: "SEK.",
            joined: "Teilnehmende",
            wishlists: "Wunschlisten",
            opened: "Geöffnete Umschläge",
            delivered: "Übergeben",
            startLiveDraw: "Live-Auslosung starten!",
            drawnHeadline: "Geheime Zuordnungen versiegelt!",
            drawnSub: "Alle können jetzt auf ihrem Handy oder Laptop ihren goldenen Umschlag in Surprillo öffnen.",
            wallTitle: "Teilnehmer-Wand",
            wishlistReady: "Wünsche bereit",
            loading: "TV-Modus wird geladen...",
            errDraw: "Auslosung fehlgeschlagen.",
          }
        : {
            tvBadge: "OFFICE TV / BIG SCREEN MODE",
            exit: "Exit TV Mode",
            fullscreen: "Fullscreen",
            exitFs: "Exit Fullscreen",
            privacy: "Zero-Knowledge · Matches Stay Secret",
            liveSync: "Live Auto-Sync",
            untilDraw: "COUNTDOWN TO SECRET DRAW",
            untilGift: "COUNTDOWN TO GIFT EXCHANGE DAY",
            days: "DAYS",
            hours: "HOURS",
            mins: "MINUTES",
            secs: "SECONDS",
            joined: "Joined Employees",
            wishlists: "Wishlists Ready",
            opened: "Envelopes Opened",
            delivered: "Gifts Delivered",
            startLiveDraw: "Launch Live Draw!",
            drawnHeadline: "Secret Matches Are Sealed!",
            drawnSub: "Everyone can now open Surprillo on their phone or laptop to break the gold seal on their mystery envelope.",
            wallTitle: "Live Participant Wall",
            wishlistReady: "Wishlist Ready",
            loading: "Preparing Office TV Mode...",
            errDraw: "Could not start the draw.",
          };

  async function fetchEvent() {
    try {
      const res = await fetch(`/api/events/${eventId}`, { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as TvEventData;
        setData(json);
      }
    } catch {
      // ignore transient poll errors
    }
  }

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/events/${eventId}`, { cache: "no-store" });
        if (res.ok && active) {
          const json = (await res.json()) as TvEventData;
          setData(json);
        }
      } catch {
        // ignore transient poll errors
      }
    };
    void load();
    const pollId = setInterval(() => void load(), 10_000);
    return () => {
      active = false;
      clearInterval(pollId);
    };
  }, [eventId]);

  useEffect(() => {
    if (!data) return;
    const isDrawn = data.event.status === "DRAWN" || data.event.status === "COMPLETED";
    const target = isDrawn ? data.event.eventDate : data.event.drawDate;
    const tick = () => setClock(splitCountdown(target));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data]);

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  }

  function fireTvConfetti() {
    const colors = ["#D7B66D", "#F8E4B0", "#C52D49", "#FFFFFF", "#7B1738"];
    confetti({ particleCount: 140, spread: 100, origin: { y: 0.55 }, colors });
    setTimeout(() => {
      confetti({ particleCount: 90, angle: 60, spread: 70, origin: { x: 0.1, y: 0.65 }, colors });
      confetti({ particleCount: 90, angle: 120, spread: 70, origin: { x: 0.9, y: 0.65 }, colors });
    }, 350);
  }

  async function handleLiveCeremonyDraw() {
    if (countdownNum !== null) return;
    for (const n of [3, 2, 1]) {
      setCountdownNum(n);
      await new Promise((r) => setTimeout(r, 950));
    }
    setCountdownNum(0);

    try {
      const res = await fetch(`/api/events/${eventId}/draw`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || c.errDraw);
        setCountdownNum(null);
        return;
      }
      setCountdownNum(null);
      setCelebrating(true);
      fireTvConfetti();
      await fetchEvent();
      setTimeout(() => setCelebrating(false), 7000);
    } catch {
      toast.error(c.errDraw);
      setCountdownNum(null);
    }
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#1F050E] text-white flex flex-col items-center justify-center gap-4">
        <Tv className="h-10 w-10 text-gold animate-pulse" />
        <p className="text-sm font-semibold text-white/80">{c.loading}</p>
      </div>
    );
  }

  const { event, isAdmin, stats, participants } = data;
  const isOpen = event.status === "OPEN" || event.status === "DRAFT";
  const isDrawn = event.status === "DRAWN" || event.status === "COMPLETED";
  const joinedParticipants = participants.filter((p) => p.status === "JOINED");
  const participationPct =
    stats.totalCompanyMembers > 0
      ? Math.round((stats.joinedCount / stats.totalCompanyMembers) * 100)
      : 0;

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#230610] via-[#4D1025] to-[#1D050D] text-white flex flex-col justify-between p-5 sm:p-8 lg:p-10">
      {/* Ambient Gold Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[760px] rounded-full bg-gold/12 blur-[120px]"
      />

      {/* Dramatic 3-2-1 Live Draw Overlay */}
      <AnimatePresence>
        {countdownNum !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1A040C]/92 backdrop-blur-lg"
          >
            <motion.div
              key={countdownNum}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.6, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="font-[family-name:var(--font-display)] text-[140px] sm:text-[200px] font-bold text-gold drop-shadow-[0_0_50px_rgba(215,182,109,0.6)]"
            >
              {countdownNum > 0 ? countdownNum : <Sparkles className="h-32 w-32 text-gold" />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Logo size="md" inverted showSlogan slogan={t.brand.slogan} />
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-widest text-gold">
            <Tv className="h-3.5 w-3.5" />
            {c.tvBadge}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            {c.liveSync}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={toggleFullscreen}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{isFullscreen ? c.exitFs : c.fullscreen}</span>
          </Button>
          <Link
            href={`/etkinlikler/${eventId}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/85 hover:bg-white/15 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {c.exit}
          </Link>
        </div>
      </header>

      {/* Center Stage */}
      <main className="relative z-10 mx-auto w-full max-w-6xl py-6 lg:py-8 space-y-8">
        <div className="text-center space-y-3">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-gold">
            {event.companyName}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            {event.title}
          </h1>
        </div>

        {/* Drawn Celebration Banner OR Giant Countdown */}
        {isDrawn && celebrating ? (
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-3xl border-2 border-gold bg-gradient-to-r from-gold/25 via-primary/70 to-gold/25 p-8 sm:p-10 text-center space-y-3 shadow-2xl"
          >
            <Sparkles className="mx-auto h-10 w-10 text-gold" />
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-gold">
              {c.drawnHeadline}
            </h2>
            <p className="text-base text-white/90 max-w-2xl mx-auto">{c.drawnSub}</p>
          </motion.div>
        ) : (
          <div className="space-y-4 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/70">
              {isDrawn ? c.untilGift : c.untilDraw}
            </p>
            <div className="grid grid-cols-4 gap-3 sm:gap-5 max-w-2xl mx-auto">
              {[
                { val: clock.days, label: c.days },
                { val: clock.hours, label: c.hours },
                { val: clock.minutes, label: c.mins },
                { val: clock.seconds, label: c.secs },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl sm:rounded-3xl border border-gold/35 bg-white/8 backdrop-blur-md py-4 sm:py-6 px-2 shadow-xl"
                >
                  <div className="font-[family-name:var(--font-display)] text-3xl sm:text-5xl lg:text-6xl font-bold text-gold tabular-nums">
                    {String(unit.val).padStart(2, "0")}
                  </div>
                  <div className="mt-1 text-[10px] sm:text-xs font-bold tracking-widest text-white/70">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Ceremony CTA for Admin when OPEN */}
        {isAdmin && isOpen && stats.joinedCount >= 2 && (
          <div className="flex justify-center">
            <Button
              variant="gold"
              size="lg"
              onClick={handleLiveCeremonyDraw}
              className="px-8 py-4 h-auto text-base sm:text-lg shadow-[0_0_40px_rgba(215,182,109,0.35)]"
            >
              <Shuffle className="h-5 w-5" />
              {c.startLiveDraw} ({stats.joinedCount})
            </Button>
          </div>
        )}

        {/* Live Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/15 bg-white/8 p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/20 text-gold">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">
                {stats.joinedCount}
                <span className="text-base text-white/50">/{stats.totalCompanyMembers}</span>
              </div>
              <div className="text-xs text-white/75">{c.joined} ({participationPct}%)</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/8 p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-500/20 text-pink-200">
              <Heart className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">{stats.wishlistCount}</div>
              <div className="text-xs text-white/75">{c.wishlists}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/8 p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20 text-amber-200">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">
                {stats.revealedCount}
                {isDrawn && <span className="text-base text-white/50">/{stats.joinedCount}</span>}
              </div>
              <div className="text-xs text-white/75">{c.opened}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/8 p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200">
              <Gift className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">
                {stats.deliveredCount}
                {isDrawn && <span className="text-base text-white/50">/{stats.joinedCount}</span>}
              </div>
              <div className="text-xs text-white/75">{c.delivered}</div>
            </div>
          </div>
        </div>

        {/* Live Participant Wall (Zero-Knowledge) */}
        <div className="rounded-3xl border border-white/15 bg-white/6 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {c.wallTitle} ({joinedParticipants.length})
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-white/70">
              <Lock className="h-3.5 w-3.5 text-emerald-300" />
              {c.privacy}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {joinedParticipants.slice(0, 25).map((p) => (
              <div
                key={p.userId}
                className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/10 px-3 py-2.5 min-w-0"
              >
                <Avatar name={p.name} size="sm" variant="gold" className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate">{p.name}</p>
                  <p className="text-[10px] text-white/65 truncate">
                    {p.hasWishlist ? `★ ${c.wishlistReady}` : p.department || "Surprillo"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer Note */}
      <footer className="relative z-10 text-center text-xs text-white/50">
        Surprillo · {c.privacy}
      </footer>
    </div>
  );
}
