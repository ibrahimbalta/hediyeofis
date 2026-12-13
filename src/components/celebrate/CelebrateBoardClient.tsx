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
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  CELEBRATE_OCCASIONS,
  type NoteAccent,
  type PublicBoardData,
  type PublicBoardNote,
} from "@/lib/celebrate-public";

const EMOJI_CHOICES = ["🎉", "🎂", "❤️", "✨", "🥂", "💐", "🎁", "🎓", "🌟"];

const ACCENT_STYLES: Record<
  NoteAccent,
  { card: string; badge: string; dot: string; labels: { tr: string; en: string; de: string } }
> = {
  cream: {
    card: "bg-white border-border/90 text-foreground",
    badge: "bg-background text-muted border-border",
    dot: "bg-[#FAF6EF] border-border-strong",
    labels: { tr: "Krem", en: "Cream", de: "Creme" },
  },
  gold: {
    card: "bg-[#FFFDF5] border-gold/55 text-foreground",
    badge: "bg-gold-soft text-primary-deep border-gold/40",
    dot: "bg-[#D7B66D] border-[#B8923E]",
    labels: { tr: "Altın", en: "Gold", de: "Gold" },
  },
  rose: {
    card: "bg-[#FFF7F8] border-accent/25 text-foreground",
    badge: "bg-accent/10 text-accent border-accent/20",
    dot: "bg-[#F4C2CC] border-[#C52D49]",
    labels: { tr: "Gül", en: "Rose", de: "Rosé" },
  },
  burgundy: {
    card: "bg-gradient-to-br from-[#7B1738] to-[#541329] border-gold/40 text-white",
    badge: "bg-white/12 text-gold border-white/20",
    dot: "bg-[#7B1738] border-[#541329]",
    labels: { tr: "Bordo", en: "Burgundy", de: "Bordeaux" },
  },
  sage: {
    card: "bg-[#F6FBF8] border-emerald-200/80 text-foreground",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-[#A7E3C1] border-emerald-500",
    labels: { tr: "Adaçayı", en: "Sage", de: "Salbei" },
  },
};

export function CelebrateBoardClient({
  slug,
  mode,
}: {
  slug: string;
  mode: "sign" | "envelope";
}) {
  const { locale } = useI18n();
  const [board, setBoard] = useState<PublicBoardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(mode === "sign");

  const [authorName, setAuthorName] = useState("");
  const [relation, setRelation] = useState("");
  const [message, setMessage] = useState("");
  const [emoji, setEmoji] = useState("🎉");
  const [accent, setAccent] = useState<NoteAccent>("cream");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const ui =
    locale === "tr"
      ? {
          notFound: "Tebrik panosu bulunamadı.",
          loadErr: "Pano yüklenirken bir sorun oluştu.",
          notFoundDesc:
            "Bağlantı hatalı olabilir veya 90 günlük saklama süresi dolmuş olabilir.",
          createNew: "Yeni Tebrik Zarfı Oluştur",
          errNoteFields: "Lütfen adınızı ve tebrik mesajınızı yazın.",
          errAddNote: "Not eklenemedi.",
          okAdded: "Tebrik notun panoya eklendi! 🎉",
          copiedToast: "Bağlantı kopyalandı!",
          sealedBadge: "Mühürlü Sürpriz Tebrik Zarfı",
          forRecipient: (name: string) => `Sevgili ${name} İçin`,
          sealedCount: (n: number) =>
            `Sevdiklerinden ${n} özel tebrik notu bu zarfın içinde seni bekliyor.`,
          sealedFallback: (creator: string) =>
            `${creator} senin için özel bir kutlama zarfı hazırladı.`,
          openSeal: "Altın Mührü Aç",
          defaultOcc: "Birlikte Kutla",
          notesCount: (n: number) => `${n} Tebrik Notu`,
          preparedBy: (recipient: string, creator: string) => (
            <>
              <strong className="text-gold">{recipient}</strong> için {creator} ve sevdikleri
              tarafından hazırlandı.
            </>
          ),
          copied: "Kopyalandı",
          inviteLink: "Davet Linki",
          viewEnvelope: "Mühürlü Zarfı Gör",
          printPdf: "PDF Hatıra İndir / Yazdır",
          addOwnNote: "Sen de Not Ekle",
          formHeading: (name: string) => `${name} İçin Tebrik Notunu Bırak`,
          noAccount: "Hesap gerekmez",
          namePlaceholder: "Adın Soyadın *",
          relationPlaceholder: "Yakınlığın (Örn: Kuzenin, İş arkadaşın)",
          msgPlaceholder: (name: string) =>
            `Sevgili ${name}, güzel dileklerini buraya yaz...`,
          submitNote: "Notu Panoya Ekle",
          emptyTitle: "Henüz tebrik notu eklenmemiş",
          emptyDesc:
            "İlk notu sen bırak veya davet linkini WhatsApp grubunda paylaş!",
          madeWith: "Surprillo ile hazırlandı ✨",
          madeWithDesc:
            "Sen de sevdiklerin için ücretsiz mühürlü tebrik zarfı oluştur veya şirketinde kullan.",
          newEnvelope: "Yeni Zarf Oluştur",
          corpBtn: "Kurumsal Surprillo",
          signWa: (name: string, url: string) =>
            `🎉 ${name} için ortak tebrik zarfı hazırlıyoruz! Sen de birkaç saniyede notunu ekle: ${url}`,
        }
      : locale === "de"
        ? {
            notFound: "Grußwand nicht gefunden.",
            loadErr: "Fehler beim Laden der Grußwand.",
            notFoundDesc:
              "Der Link ist möglicherweise ungültig oder nach 90 Tagen abgelaufen.",
            createNew: "Neuen Grußumschlag erstellen",
            errNoteFields: "Bitte geben Sie Ihren Namen und eine Nachricht ein.",
            errAddNote: "Nachricht konnte nicht hinzugefügt werden.",
            okAdded: "Dein Gruß wurde hinzugefügt! 🎉",
            copiedToast: "Link kopiert!",
            sealedBadge: "Versiegelter Überraschungs-Umschlag",
            forRecipient: (name: string) => `Für ${name}`,
            sealedCount: (n: number) =>
              `${n} herzliche Nachrichten deiner Liebsten warten in diesem Umschlag auf dich.`,
            sealedFallback: (creator: string) =>
              `${creator} hat einen besonderen Grußumschlag für dich vorbereitet.`,
            openSeal: "Goldenes Siegel öffnen",
            defaultOcc: "Gemeinsam Feiern",
            notesCount: (n: number) => `${n} Glückwünsche`,
            preparedBy: (recipient: string, creator: string) => (
              <>
                Für <strong className="text-gold">{recipient}</strong> von {creator} &
                Liebsten erstellt.
              </>
            ),
            copied: "Kopiert",
            inviteLink: "Einladungslink",
            viewEnvelope: "Umschlag ansehen",
            printPdf: "Als PDF speichern / drucken",
            addOwnNote: "Gruß hinzufügen",
            formHeading: (name: string) => `Hinterlasse deinen Gruß für ${name}`,
            noAccount: "Kein Konto nötig",
            namePlaceholder: "Dein Name *",
            relationPlaceholder: "Beziehung (z. B. Schwester, Kollege)",
            msgPlaceholder: (name: string) =>
              `Liebe/r ${name}, schreibe deine Wünsche hier...`,
            submitNote: "Gruß posten",
            emptyTitle: "Noch keine Nachrichten vorhanden",
            emptyDesc:
              "Hinterlasse den ersten Gruß oder teile den Link in deiner Gruppe!",
            madeWith: "Erstellt mit Surprillo ✨",
            madeWithDesc:
              "Erstelle deinen eigenen kostenlosen Grußumschlag oder nutze Surprillo im Unternehmen.",
            newEnvelope: "Neuer Umschlag",
            corpBtn: "Surprillo Business",
            signWa: (name: string, url: string) =>
              `🎉 Wir erstellen einen gemeinsamen Grußumschlag für ${name}! Hinterlasse in Sekunden deinen Wunsch: ${url}`,
          }
        : {
            notFound: "Celebration board not found.",
            loadErr: "Something went wrong while loading this board.",
            notFoundDesc: "The link may be invalid or its 90-day retention period has ended.",
            createNew: "Create a New Group Card",
            errNoteFields: "Please enter your name and your message.",
            errAddNote: "Could not add note.",
            okAdded: "Your wish has been added to the board! 🎉",
            copiedToast: "Link copied!",
            sealedBadge: "Gold-Sealed Surprise Group Card",
            forRecipient: (name: string) => `For ${name}`,
            sealedCount: (n: number) =>
              `${n} heartfelt wishes from your loved ones are waiting inside this envelope.`,
            sealedFallback: (creator: string) =>
              `${creator} prepared a special celebration envelope for you.`,
            openSeal: "Open Gold Seal",
            defaultOcc: "Celebrate Together",
            notesCount: (n: number) => `${n} Wishes`,
            preparedBy: (recipient: string, creator: string) => (
              <>
                Prepared for <strong className="text-gold">{recipient}</strong> by {creator}{" "}
                and loved ones.
              </>
            ),
            copied: "Copied",
            inviteLink: "Invite Link",
            viewEnvelope: "View Sealed Envelope",
            printPdf: "Download / Print PDF Keepsake",
            addOwnNote: "Add Your Wish",
            formHeading: (name: string) => `Leave a Wish for ${name}`,
            noAccount: "No account required",
            namePlaceholder: "Your Name *",
            relationPlaceholder: "Relationship (e.g. Cousin, Teammate)",
            msgPlaceholder: (name: string) =>
              `Dear ${name}, write your heartfelt wish here...`,
            submitNote: "Post Wish to Board",
            emptyTitle: "No wishes yet",
            emptyDesc: "Be the first to sign or share the invite link in your group chat!",
            madeWith: "Made with Surprillo ✨",
            madeWithDesc:
              "Create a free sealed group card for your loved ones or bring Surprillo to your company.",
            newEnvelope: "Create New Card",
            corpBtn: "Surprillo for Teams",
            signWa: (name: string, url: string) =>
              `🎉 We're making a surprise group card for ${name}! Add your wish in seconds: ${url}`,
          };

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/celebrate/${encodeURIComponent(slug)}`);
        const json = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(json.error || ui.notFound);
        } else {
          setBoard(json);
        }
      } catch {
        if (active) setError(ui.loadErr);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      toast.error(ui.errNoteFields);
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
        toast.error(json.error || ui.errAddNote);
        return;
      }
      setBoard((prev) =>
        prev ? { ...prev, notes: [json.note as PublicBoardNote, ...prev.notes] } : prev
      );
      setAuthorName("");
      setRelation("");
      setMessage("");
      toast.success(ui.okAdded);
    } finally {
      setSubmitting(false);
    }
  }

  function copyShareLink(path: string) {
    const full =
      typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    navigator.clipboard?.writeText(full);
    setCopied(true);
    toast.success(ui.copiedToast);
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
          {error || ui.notFound}
        </h1>
        <p className="text-sm text-muted">{ui.notFoundDesc}</p>
        <Link
          href="/birlikte-kutla"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep"
        >
          {ui.createNew}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const occ = CELEBRATE_OCCASIONS.find((o) => o.id === board.occasion);
  const occLabel = occ ? (occ.labels[locale] ?? occ.labels.en) : ui.defaultOcc;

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
              {ui.sealedBadge}
            </span>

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
                {ui.forRecipient(board.recipientName)}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold leading-snug">
                {board.title}
              </h1>
              <p className="text-sm text-white/80">
                {board.notes.length > 0
                  ? ui.sealedCount(board.notes.length)
                  : ui.sealedFallback(board.creatorName)}
              </p>
            </div>

            <button
              type="button"
              onClick={openEnvelope}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E2C47C] via-[#D7B66D] to-[#CCA758] px-6 py-4 text-sm font-bold text-primary-deep hover:brightness-105 active:scale-[0.99] transition-all shadow-[0_10px_28px_rgba(215,182,109,0.34)] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              {ui.openSeal}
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
    ui.signWa(
      board.recipientName,
      typeof window !== "undefined" ? `${window.location.origin}${signPath}` : signPath
    )
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[26px] bg-gradient-to-br from-[#7B1738] via-[#65122D] to-[#4A0E22] p-6 sm:p-8 text-white shadow-xl ring-1 ring-gold/30 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold/18 blur-3xl print:hidden"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-gold/30 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-gold">
              <span>{occ?.emoji ?? "🎉"}</span>
              {occLabel} · {ui.notesCount(board.notes.length)}
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-bold leading-tight">
              {board.title}
            </h1>
            <p className="text-xs sm:text-sm text-white/80">
              {ui.preparedBy(board.recipientName, board.creatorName)}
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
                  {copied ? ui.copied : ui.inviteLink}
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
                  {ui.viewEnvelope}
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
                  {ui.printPdf}
                </Button>
                <Link
                  href={signPath}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-white/15 border border-white/20 px-3.5 text-xs font-semibold text-white hover:bg-white/25 transition-colors"
                >
                  <Heart className="h-3.5 w-3.5 text-gold" />
                  {ui.addOwnNote}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {mode === "sign" && (
        <form
          onSubmit={handleAddNote}
          className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-4 print:hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-primary-deep flex items-center gap-2">
              <Heart className="h-4 w-4 text-accent" />
              {ui.formHeading(board.recipientName)}
            </h2>
            <span className="text-[11px] text-muted">{ui.noAccount}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              maxLength={60}
              placeholder={ui.namePlaceholder}
            />
            <Input
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              maxLength={40}
              placeholder={ui.relationPlaceholder}
            />
          </div>

          <textarea
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={600}
            rows={3}
            placeholder={ui.msgPlaceholder(board.recipientName)}
            className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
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

              <div className="flex items-center gap-1.5 pl-1 border-l border-border">
                {(Object.keys(ACCENT_STYLES) as NoteAccent[]).map((key) => {
                  const lbl = ACCENT_STYLES[key].labels[locale] ?? ACCENT_STYLES[key].labels.en;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAccent(key)}
                      title={lbl}
                      aria-label={lbl}
                      className={`h-6 w-6 rounded-full border-2 transition-transform cursor-pointer ${
                        ACCENT_STYLES[key].dot
                      } ${accent === key ? "scale-125 ring-2 ring-primary/40" : ""}`}
                    />
                  );
                })}
              </div>
            </div>

            <Button type="submit" loading={submitting}>
              <Send className="h-3.5 w-3.5" />
              {ui.submitNote}
            </Button>
          </div>
        </form>
      )}

      {board.notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/60 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-foreground">{ui.emptyTitle}</p>
          <p className="text-xs text-muted">{ui.emptyDesc}</p>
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

      <div className="rounded-2xl border border-border bg-surface p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-primary-deep">{ui.madeWith}</p>
          <p className="text-xs text-muted">{ui.madeWithDesc}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/birlikte-kutla"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            {ui.newEnvelope}
          </Link>
          <Link
            href="/kayit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
          >
            {ui.corpBtn}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
