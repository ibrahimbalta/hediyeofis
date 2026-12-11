"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Heart,
  LayoutGrid,
  List,
  MessageSquareHeart,
  Printer,
  Send,
  Sparkles,
  Star,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { LogoMark } from "@/components/brand/Logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/input";
import { EmptyState, LoadingState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";

interface CommunityPostItem {
  id: string;
  type: "THANK_YOU" | "MEMORY";
  body: string;
  status: "VISIBLE" | "HIDDEN";
  isAnonymous: boolean;
  authorName: string;
  createdAt: string;
}

interface FeedbackSummary {
  averageRating: number | null;
  count: number;
  items: Array<{
    id: string;
    rating: number | null;
    body: string;
    authorName: string | null;
    createdAt: string;
  }>;
}

export function CommunityClient({ eventId }: { eventId: string }) {
  const { locale } = useI18n();
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(true);
  const [canModerate, setCanModerate] = useState(false);
  const [posts, setPosts] = useState<CommunityPostItem[]>([]);
  const [feedbackSummary, setFeedbackSummary] = useState<FeedbackSummary | null>(null);

  const [type, setType] = useState<"THANK_YOU" | "MEMORY" | "FEEDBACK">("THANK_YOU");
  const [body, setBody] = useState("");
  const [rating, setRating] = useState(5);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState<"board" | "list">("board");

  const dateLocale = locale === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";
  const fmtDateTime = (iso: string) =>
    new Intl.DateTimeFormat(dateLocale, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  const c =
    locale === "tr"
      ? {
          errPost: "Paylaşım gönderilemedi.",
          hiddenOk: "Paylaşım gizlendi.",
          visibleOk: "Paylaşım tekrar görünür yapıldı.",
          loading: "Topluluk panosu yükleniyor...",
          back: "Etkinliğe Dön",
          eyebrow: "Surprillo Community",
          title: "Teşekkür & Anı Panosu",
          subtitle: "Etkinlik mutluluğunu paylaşın, teşekkür edin veya yönetime geri bildirim bırakın.",
          disabledTitle: "Bu etkinlikte topluluk panosu kapalı",
          disabledDesc: "Şirket yöneticisi yeni etkinlik oluştururken Surprillo Topluluk modülünü aktif edebilir.",
          newPost: "Yeni Paylaşım",
          optThankYou: "Teşekkür Mesajı (Herkese Açık)",
          optMemory: "Etkinlik Anısı (Herkese Açık)",
          optFeedback: "Etkinlik Değerlendirmesi (Sadece İK / Yönetici)",
          ratingLabel: "Puan:",
          starsAria: (n: number) => `${n} yıldız`,
          placeholder: "Teşekkür mesajınızı veya etkinlik anınızı yazın...",
          anonCheck: "Anonim olarak paylaş",
          submitBtn: "Paylaş",
          spoilerNote: "Not: Gizli eşleşmeyi açık eden bilgi paylaşmamaya özen gösterin.",
          fbTitle: "Etkinlik Değerlendirme Özeti (Yönetici Görünümü)",
          avgLabel: "Ortalama:",
          anonEmp: "Anonim Çalışan",
          emptyTitle: "Henüz paylaşım yapılmadı",
          emptyDesc: "İlk teşekkür mesajını veya anıyı siz paylaşın!",
          badgeThank: "Teşekkür",
          badgeMem: "Anı",
          hideTitle: "Gizle",
          showTitle: "Göster",
        }
      : locale === "de"
        ? {
            errPost: "Beitrag konnte nicht gesendet werden.",
            hiddenOk: "Beitrag ausgeblendet.",
            visibleOk: "Beitrag wieder sichtbar.",
            loading: "Team-Pinnwand wird geladen...",
            back: "Zurück zum Event",
            eyebrow: "Surprillo Community",
            title: "Dankeschön- & Erinnerungs-Pinnwand",
            subtitle: "Teile deine Freude, sag Danke oder gib dem HR-Team Feedback.",
            disabledTitle: "Team-Pinnwand ist für dieses Event deaktiviert",
            disabledDesc: "Admins können das Community-Modul beim Erstellen eines Events aktivieren.",
            newPost: "Neuer Beitrag",
            optThankYou: "Dankeschön-Nachricht (Öffentlich)",
            optMemory: "Event-Erinnerung (Öffentlich)",
            optFeedback: "Event-Feedback (Nur HR / Admin)",
            ratingLabel: "Bewertung:",
            starsAria: (n: number) => `${n} Sterne`,
            placeholder: "Schreibe deine Dankesnachricht oder Erinnerung...",
            anonCheck: "Anonym posten",
            submitBtn: "Teilen",
            spoilerNote: "Hinweis: Bitte keine Infos teilen, die dein geheimes Match verraten.",
            fbTitle: "Event-Feedback-Übersicht (Admin-Ansicht)",
            avgLabel: "Durchschnitt:",
            anonEmp: "Anonymer Mitarbeitender",
            emptyTitle: "Noch keine Beiträge",
            emptyDesc: "Teile als Erste/r ein Dankeschön oder eine Erinnerung!",
            badgeThank: "Danke",
            badgeMem: "Erinnerung",
            hideTitle: "Ausblenden",
            showTitle: "Einblenden",
          }
        : {
            errPost: "Could not submit post.",
            hiddenOk: "Post hidden.",
            visibleOk: "Post restored.",
            loading: "Loading community wall...",
            back: "Back to Event",
            eyebrow: "Surprillo Community",
            title: "Thank-You & Memories Wall",
            subtitle: "Share the joy of the event, thank your secret match, or leave feedback for HR.",
            disabledTitle: "Community wall is disabled for this event",
            disabledDesc: "Company admins can enable the Surprillo Community module when creating an event.",
            newPost: "New Post",
            optThankYou: "Thank-You Note (Public)",
            optMemory: "Event Memory (Public)",
            optFeedback: "Event Feedback (HR / Admin Only)",
            ratingLabel: "Rating:",
            starsAria: (n: number) => `${n} stars`,
            placeholder: "Write your thank-you message or favorite memory...",
            anonCheck: "Post anonymously",
            submitBtn: "Post",
            spoilerNote: "Note: Please avoid sharing details that reveal secret matches prematurely.",
            fbTitle: "Event Feedback Summary (Admin View)",
            avgLabel: "Average:",
            anonEmp: "Anonymous Employee",
            emptyTitle: "No posts yet",
            emptyDesc: "Be the first to share a thank-you note or memory!",
            badgeThank: "Thank You",
            badgeMem: "Memory",
            hideTitle: "Hide",
            showTitle: "Show",
          };

  async function load() {
    try {
      const res = await fetch(`/api/events/${eventId}/community`, { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setEnabled(Boolean(d.communityEnabled));
        setCanModerate(Boolean(d.canModerate));
        setPosts(d.posts || []);
        setFeedbackSummary(d.feedbackSummary ?? null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/events/${eventId}/community`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          body,
          ...(type === "FEEDBACK" ? { rating } : {}),
          isAnonymous,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || c.errPost);
      } else {
        setBody("");
        toast.success(json.message);
        await load();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleModeration(post: CommunityPostItem) {
    const next = post.status === "VISIBLE" ? "HIDDEN" : "VISIBLE";
    const res = await fetch(`/api/events/${eventId}/community/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      toast.success(next === "HIDDEN" ? c.hiddenOk : c.visibleOk);
      await load();
    }
  }

  if (loading) return <LoadingState message={c.loading} />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/etkinlikler/${eventId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {c.back}
        </Link>

        {enabled && posts.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-border bg-surface-muted p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("board")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "board"
                    ? "bg-surface text-primary-deep shadow-2xs"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                {locale === "tr" ? "Pano" : locale === "de" ? "Pinnwand" : "Board"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-surface text-primary-deep shadow-2xs"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                {locale === "tr" ? "Liste" : locale === "de" ? "Liste" : "List"}
              </button>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.print()}
            >
              <Printer className="h-3.5 w-3.5" />
              {locale === "tr"
                ? "Tebrik Kartı / PDF"
                : locale === "de"
                  ? "Karte drucken / PDF"
                  : "Print / Save PDF"}
            </Button>
          </div>
        )}
      </div>

      {/* Print-ready Celebratory Group Card Header */}
      <div className="rounded-3xl border border-gold/55 bg-gradient-to-br from-primary-deep via-primary to-[#99224A] p-6 sm:p-7 text-white shadow-md">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-gold/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
              <Sparkles className="h-3 w-3" />
              {c.eyebrow}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-white">
              {c.title}
            </h1>
            <p className="text-xs sm:text-sm text-white/80 print:hidden">{c.subtitle}</p>
            <p className="hidden print:block text-xs text-gold/90 font-medium">
              {locale === "tr"
                ? "Ekibimizin birlikte hazırladığı özel hatıra ve teşekkür panosu"
                : locale === "de"
                  ? "Gemeinsame Dankeschön- und Erinnerungskarte unseres Teams"
                  : "A keepsake celebration card signed together by our team"}
            </p>
          </div>
          <LogoMark size={48} className="hidden sm:block print:block" />
        </div>
      </div>

      {!enabled ? (
        <EmptyState
          icon={<MessageSquareHeart className="h-6 w-6" />}
          title={c.disabledTitle}
          description={c.disabledDesc}
        />
      ) : (
        <>
          <Card className="print:hidden">
            <CardHeader>
              <CardTitle>{c.newPost}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select
                    value={type}
                    onChange={(e) =>
                      setType(e.target.value as "THANK_YOU" | "MEMORY" | "FEEDBACK")
                    }
                  >
                    <option value="THANK_YOU">{c.optThankYou}</option>
                    <option value="MEMORY">{c.optMemory}</option>
                    <option value="FEEDBACK">{c.optFeedback}</option>
                  </Select>

                  {type === "FEEDBACK" && (
                    <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
                      <span className="text-xs font-semibold text-muted">{c.ratingLabel}</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          className="cursor-pointer"
                          aria-label={c.starsAria(n)}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              n <= rating ? "fill-gold text-gold-dark" : "text-muted/40"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <Textarea
                  required
                  minLength={3}
                  maxLength={1000}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={c.placeholder}
                />

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                    {c.anonCheck}
                  </label>
                  <Button type="submit" loading={submitting} disabled={!body.trim()}>
                    <Send className="h-4 w-4" />
                    {c.submitBtn}
                  </Button>
                </div>

                <p className="text-[11px] text-muted">{c.spoilerNote}</p>
              </form>
            </CardContent>
          </Card>

          {/* Manager Feedback Summary */}
          {feedbackSummary && feedbackSummary.count > 0 && (
            <Card className="border-gold/40 print:hidden">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-gold text-gold-dark" />
                    {c.fbTitle}
                  </CardTitle>
                  <Badge variant="gold">
                    {c.avgLabel} {feedbackSummary.averageRating ?? "—"} / 5 ({feedbackSummary.count})
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {feedbackSummary.items.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl bg-background p-3.5 border border-border text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        {f.authorName ?? c.anonEmp}
                      </span>
                      <span className="font-bold text-gold-dark">{f.rating} / 5 ★</span>
                    </div>
                    <p className="text-muted">{f.body}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Public Feed / Kudoboard Grid */}
          <div
            className={
              viewMode === "board" && posts.length > 0
                ? "grid gap-4 sm:grid-cols-2"
                : "space-y-3"
            }
          >
            {posts.length === 0 ? (
              <EmptyState
                icon={<Heart className="h-5 w-5" />}
                title={c.emptyTitle}
                description={c.emptyDesc}
              />
            ) : (
              posts.map((p) => (
                <Card
                  key={p.id}
                  className={`${p.status === "HIDDEN" ? "opacity-55 border-dashed print:hidden" : ""} ${
                    viewMode === "board"
                      ? "break-inside-avoid border-gold/45 bg-gradient-to-b from-[#FFFDF9] to-gold-soft/30"
                      : ""
                  }`}
                >
                  <CardContent className="pt-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          name={p.authorName}
                          size="sm"
                          variant={p.type === "THANK_YOU" ? "gold" : "burgundy"}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-foreground truncate">
                            {p.authorName}
                          </p>
                          <p className="text-[10px] text-muted">{fmtDateTime(p.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge variant={p.type === "THANK_YOU" ? "gold" : "default"}>
                          {p.type === "THANK_YOU" ? c.badgeThank : c.badgeMem}
                        </Badge>
                        {canModerate && (
                          <button
                            type="button"
                            onClick={() => toggleModeration(p)}
                            className="text-muted hover:text-primary cursor-pointer print:hidden"
                            title={p.status === "VISIBLE" ? c.hideTitle : c.showTitle}
                          >
                            {p.status === "VISIBLE" ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap border-l-2 border-gold/60 pl-3 italic">
                      {p.body}
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Print-only Keepsake Footer */}
          {posts.length > 0 && (
            <div className="hidden print:flex items-center justify-between border-t border-gold/40 pt-4 text-[11px] text-muted">
              <span className="font-semibold text-primary-deep">
                Surprillo ·{" "}
                {locale === "tr"
                  ? "Mutluluk ofiste paylaşılır!"
                  : locale === "de"
                    ? "Freude wird im Büro geteilt!"
                    : "Happiness is shared at the office!"}
              </span>
              <span>surprillo.com</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
