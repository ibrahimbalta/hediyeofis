"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  Copy,
  Gift,
  Heart,
  Mail,
  MessageCircle,
  Printer,
  Send,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CELEBRATE_OCCASIONS,
  type NoteAccent,
  type PublicBoardData,
  type PublicBoardNote,
} from "@/lib/celebrate-public";

const EMOJI_CHOICES = ["🎉", "🎂", "❤️", "✨", "🥂", "💐", "🎁", "🎓", "🌟"];

const ACCENT_STYLES: Record<
  NoteAccent,
  { card: string; badge: string; dot: string; label: string }
> = {
  cream: {
    card: "bg-white border-border/90 text-foreground",
    badge: "bg-background text-muted border-border",
    dot: "bg-[#FAF6EF] border-border-strong",
    label: "Krem",
  },
  gold: {
    card: "bg-[#FFFDF5] border-gold/55 text-foreground",
    badge: "bg-gold-soft text-primary-deep border-gold/40",
    dot: "bg-[#D7B66D] border-[#B8923E]",
    label: "Altın",
  },
  rose: {
    card: "bg-[#FFF7F8] border-accent/25 text-foreground",
    badge: "bg-accent/10 text-accent border-accent/20",
    dot: "bg-[#F4C2CC] border-[#C52D49]",
    label: "Gül",
  },
  burgundy: {
    card: "bg-gradient-to-br from-[#7B1738] to-[#541329] border-gold/40 text-white",
    badge: "bg-white/12 text-gold border-white/20",
    dot: "bg-[#7B1738] border-[#541329]",
    label: "Bordo",
  },
  sage: {
    card: "bg-[#F6FBF8] border-emerald-200/80 text-foreground",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-[#A7E3C1] border-emerald-500",
    label: "Adaçayı",
  },
};

export function CelebrateBoardClient({
  slug,
  mode,
}: {
  slug: string;
  mode: "sign" | "envelope";
}) {
  const [board, setBoard] = useState<PublicBoardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(mode === "sign");

  // Note form state
  const [authorName, setAuthorName] = useState("");
  const [relation, setRelation] = useState("");
  const [message, setMessage] = useState("");
  const [emoji, setEmoji] = useState("🎉");
  const [accent, setAccent] = useState<NoteAccent>("cream");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/celebrate/${encodeURIComponent(slug)}`);
        const json = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(json.error || "Tebrik panosu bulunamadı.");
        } else {
          setBoard(json);
        }
      } catch {
        if (active) setError("Pano yüklenirken bir sorun oluştu.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  function openEnvelope() {
    setOpened(true);
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      confetti({
        particleCount: 95,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#7B1738", "#C52D49", "#D7B66D", "#FAF6EF"],
      });
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!authorName.trim() || message.trim().length < 3) {
      toast.error("Lütfen adınızı ve tebrik mesajınızı yazın.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/celebrate/${encodeURIComponent(slug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim(),
          relation: relation.trim(),
          message: message.trim(),
          emoji,
          accent,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Not eklenemedi.");
        return;
      }
      setBoard((prev) =>
        prev ? { ...prev, notes: [json.note as PublicBoardNote, ...prev.notes] } : prev
      );
      setAuthorName("");
      setRelation("");
      setMessage("");
      toast.success("Tebrik notun panoya eklendi! 🎉");
    } finally {
      setSubmitting(false);
    }
  }

  function copyShareLink(path: string) {
    const full =
      typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    navigator.clipboard?.writeText(full);
    setCopied(true);
    toast.success("Bağlantı kopyalandı!");
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-surface p-10 text-center space-y-3 animate-pulse">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-surface-muted" />
        <div className="mx-auto h-6 w-48 rounded-lg bg-surface-muted" />
        <div className="mx-auto h-4 w-64 rounded-lg bg-surface-muted" />
      </div>
    );
  }

  if (error || !board) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-surface p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Gift className="h-7 w-7" />
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
          {error || "Tebrik panosu bulunamadı"}
        </h1>
        <p className="text-sm text-muted">
          Bağlantı hatalı olabilir veya 90 günlük saklama süresi dolmuş olabilir.
        </p>
        <Link
          href="/birlikte-kutla"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep"
        >
          Yeni Tebrik Zarfı Oluştur
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const occ = CELEBRATE_OCCASIONS.find((o) => o.id === board.occasion);

  // Sealed Velvet Burgundy Envelope Gate (for Recipient Mode)
  if (!opened) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="rounded-[28px] bg-gradient-to-b from-[#7B1738] via-[#65122D] to-[#4A0E22] p-7 sm:p-10 text-center text-white shadow-[0_24px_56px_rgba(84,19,41,0.34)] ring-1 ring-gold/30 relative overflow-hidden space-y-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 h-56 w-56 rounded-full bg-gold/20 blur-3xl"
          />

          <div className="relative z-10 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-gold/30 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
              <Sparkles className="h-3.5 w-3.5" />
              Mühürlü Sürpriz Tebrik Zarfı
            </span>

            {/* Ivory Wax-Sealed Envelope */}
            <div className="relative mx-auto my-2 flex items-center justify-center">
              <div className="relative h-[104px] w-[172px] rounded-2xl bg-gradient-to-b from-[#FFFDF9] to-[#F3E9D8] shadow-[0_14px_32px_rgba(24,5,11,0.45)] border border-white/85 overflow-hidden">
                <svg
                  viewBox="0 0 172 104"
                  className="absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M0 0 L86 58 L172 0"
                    fill="rgba(215,182,109,0.18)"
                    stroke="#DFC99B"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M0 104 L68 52 M172 104 L104 52"
                    stroke="#E8D8B9"
                    strokeWidth="1.1"
                  />
                </svg>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#F0D693] via-[#D7B66D] to-[#A9843B] shadow-[0_4px_14px_rgba(45,10,22,0.5)] ring-2 ring-[#F8E7BA]/75">
                  <Gift className="h-5 w-5 text-[#4A0E22]" strokeWidth={2.2} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold/90">
                Sevgili {board.recipientName} İçin
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold leading-snug">
                {board.title}
              </h1>
              <p className="text-sm text-white/80">
                {board.notes.length > 0
                  ? `Sevdiklerinden ${board.notes.length} özel tebrik notu bu zarfın içinde seni bekliyor.`
                  : `${board.creatorName} senin için özel bir kutlama zarfı hazırladı.`}
              </p>
            </div>

            <button
              type="button"
              onClick={openEnvelope}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E2C47C] via-[#D7B66D] to-[#CCA758] px-6 py-4 text-sm font-bold text-primary-deep hover:brightness-105 active:scale-[0.99] transition-all shadow-[0_10px_28px_rgba(215,182,109,0.34)] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Altın Mührü Aç
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const signPath = `/birlikte-kutla/${slug}`;
  const envelopePath = `/birlikte-kutla/${slug}/zarf`;
  const signWa = encodeURIComponent(
    `🎉 ${board.recipientName} için ortak tebrik zarfı hazırlıyoruz! Sen de birkaç saniyede notunu ekle: ${
      typeof window !== "undefined" ? `${window.location.origin}${signPath}` : signPath
    }`
  );

  return (
    <div className="space-y-6">
      {/* Luxury Keepsake Header Banner */}
      <div className="rounded-[26px] bg-gradient-to-br from-[#7B1738] via-[#65122D] to-[#4A0E22] p-6 sm:p-8 text-white shadow-xl ring-1 ring-gold/30 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold/18 blur-3xl print:hidden"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-gold/30 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-gold">
              <span>{occ?.emoji ?? "🎉"}</span>
              {occ?.label ?? "Birlikte Kutla"} · {board.notes.length} Tebrik Notu
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-bold leading-tight">
              {board.title}
            </h1>
            <p className="text-xs sm:text-sm text-white/80">
              <strong className="text-gold">{board.recipientName}</strong> için{" "}
              {board.creatorName} ve sevdikleri tarafından hazırlandı.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {mode === "sign" ? (
              <>
                <Button
                  size="sm"
                  variant="gold"
                  onClick={() => copyShareLink(signPath)}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Kopyalandı" : "Davet Linki"}
                </Button>
                <a
                  href={`https://wa.me/?text=${signWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-white/15 border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/25 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-gold" />
                  WhatsApp
                </a>
                <Link
                  href={envelopePath}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-white text-primary-deep px-3.5 text-xs font-bold hover:bg-background transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Mühürlü Zarfı Gör
                </Link>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="gold"
                  onClick={() => window.print()}
                >
                  <Printer className="h-3.5 w-3.5" />
                  PDF Hatıra İndir / Yazdır
                </Button>
                <Link
                  href={signPath}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-white/15 border border-white/20 px-3.5 text-xs font-semibold text-white hover:bg-white/25 transition-colors"
                >
                  <Heart className="h-3.5 w-3.5 text-gold" />
                  Sen de Not Ekle
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Add Note Form (Visible in sign mode, hidden in print) */}
      {mode === "sign" && (
        <form
          onSubmit={handleAddNote}
          className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-4 print:hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-primary-deep flex items-center gap-2">
              <Heart className="h-4 w-4 text-accent" />
              {board.recipientName} İçin Tebrik Notunu Bırak
            </h2>
            <span className="text-[11px] text-muted">Hesap gerekmez</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              maxLength={60}
              placeholder="Adın Soyadın *"
            />
            <Input
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              maxLength={40}
              placeholder="Yakınlığın (Örn: Kuzenin, İş arkadaşın)"
            />
          </div>

          <textarea
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={600}
            rows={3}
            placeholder={`Sevgili ${board.recipientName}, güzel dileklerini buraya yaz...`}
            className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* Emoji Picker */}
              <div className="flex items-center gap-1">
                {EMOJI_CHOICES.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setEmoji(em)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-base transition-transform cursor-pointer ${
                      emoji === em
                        ? "bg-primary/12 ring-2 ring-primary/40 scale-110"
                        : "hover:bg-surface-muted"
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>

              {/* Accent Swatches */}
              <div className="flex items-center gap-1.5 pl-1 border-l border-border">
                {(Object.keys(ACCENT_STYLES) as NoteAccent[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAccent(key)}
                    title={ACCENT_STYLES[key].label}
                    aria-label={ACCENT_STYLES[key].label}
                    className={`h-6 w-6 rounded-full border-2 transition-transform cursor-pointer ${
                      ACCENT_STYLES[key].dot
                    } ${accent === key ? "scale-125 ring-2 ring-primary/40" : ""}`}
                  />
                ))}
              </div>
            </div>

            <Button type="submit" loading={submitting}>
              <Send className="h-3.5 w-3.5" />
              Notu Panoya Ekle
            </Button>
          </div>
        </form>
      )}

      {/* Masonry Keepsake Notes Wall */}
      {board.notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/60 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-foreground">
            Henüz tebrik notu eklenmemiş
          </p>
          <p className="text-xs text-muted">
            İlk notu sen bırak veya davet linkini WhatsApp grubunda paylaş!
          </p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {board.notes.map((note) => {
            const style = ACCENT_STYLES[note.accent] ?? ACCENT_STYLES.cream;
            const isDark = note.accent === "burgundy";
            return (
              <article
                key={note.id}
                className={`break-inside-avoid rounded-2xl border p-5 shadow-xs space-y-3 ${style.card}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-2xl leading-none" aria-hidden="true">
                    {note.emoji}
                  </span>
                  {note.relation && (
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${style.badge}`}
                    >
                      {note.relation}
                    </span>
                  )}
                </div>
                <p
                  className={`text-sm leading-relaxed whitespace-pre-line ${
                    isDark ? "text-white/95" : "text-foreground/90"
                  }`}
                >
                  {note.message}
                </p>
                <div
                  className={`pt-2.5 border-t flex items-center justify-between text-xs ${
                    isDark ? "border-white/15 text-gold" : "border-border/70 text-primary-deep"
                  }`}
                >
                  <span className="font-bold">— {note.authorName}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Subtle B2C -> B2B Viral Growth Bridge */}
      <div className="rounded-2xl border border-border bg-surface p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-primary-deep">
            Surprillo ile hazırlandı ✨
          </p>
          <p className="text-xs text-muted">
            Sen de sevdiklerin için ücretsiz mühürlü tebrik zarfı oluştur veya şirketinde kullan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/birlikte-kutla"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            Yeni Zarf Oluştur
          </Link>
          <Link
            href="/kayit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
          >
            Kurumsal Surprillo
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
