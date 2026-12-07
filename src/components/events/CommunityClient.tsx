"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff, Heart, MessageSquareHeart, Send, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/input";
import { EmptyState, LoadingState } from "@/components/ui/states";
import { formatDateTimeTR } from "@/lib/format";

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
        toast.error(json.error || "Paylaşım gönderilemedi.");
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
      toast.success(next === "HIDDEN" ? "Paylaşım gizlendi." : "Paylaşım tekrar görünür yapıldı.");
      await load();
    }
  }

  if (loading) return <LoadingState message="Topluluk panosu yükleniyor..." />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href={`/etkinlikler/${eventId}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Etkinliğe Dön
      </Link>

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
          Hediye Ofis Community
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          Teşekkür & Anı Panosu
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Etkinlik mutluluğunu paylaşın, teşekkür edin veya yönetime geri bildirim bırakın.
        </p>
      </div>

      {!enabled ? (
        <EmptyState
          icon={<MessageSquareHeart className="h-6 w-6" />}
          title="Bu etkinlikte topluluk panosu kapalı"
          description="Şirket yöneticisi yeni etkinlik oluştururken Hediye Ofis Topluluk modülünü aktif edebilir."
        />
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Yeni Paylaşım</CardTitle>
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
                    <option value="THANK_YOU">Teşekkür Mesajı (Herkese Açık)</option>
                    <option value="MEMORY">Etkinlik Anısı (Herkese Açık)</option>
                    <option value="FEEDBACK">Etkinlik Değerlendirmesi (Sadece İK / Yönetici)</option>
                  </Select>

                  {type === "FEEDBACK" && (
                    <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
                      <span className="text-xs font-semibold text-muted">Puan:</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          className="cursor-pointer"
                          aria-label={`${n} yıldız`}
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
                  placeholder="Teşekkür mesajınızı veya etkinlik anınızı yazın..."
                />

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                    Anonim olarak paylaş
                  </label>
                  <Button type="submit" loading={submitting} disabled={!body.trim()}>
                    <Send className="h-4 w-4" />
                    Paylaş
                  </Button>
                </div>

                <p className="text-[11px] text-muted">
                  Not: Gizli eşleşmeyi açık eden bilgi paylaşmamaya özen gösterin.
                </p>
              </form>
            </CardContent>
          </Card>

          {/* Manager Feedback Summary */}
          {feedbackSummary && feedbackSummary.count > 0 && (
            <Card className="border-gold/40">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-gold text-gold-dark" />
                    Etkinlik Değerlendirme Özeti (Yönetici Görünümü)
                  </CardTitle>
                  <Badge variant="gold">
                    Ortalama: {feedbackSummary.averageRating ?? "—"} / 5 ({feedbackSummary.count})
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
                        {f.authorName ?? "Anonim Çalışan"}
                      </span>
                      <span className="font-bold text-gold-dark">{f.rating} / 5 ★</span>
                    </div>
                    <p className="text-muted">{f.body}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Public Feed */}
          <div className="space-y-3">
            {posts.length === 0 ? (
              <EmptyState
                icon={<Heart className="h-5 w-5" />}
                title="Henüz paylaşım yapılmadı"
                description="İlk teşekkür mesajını veya anıyı siz paylaşın!"
              />
            ) : (
              posts.map((p) => (
                <Card
                  key={p.id}
                  className={p.status === "HIDDEN" ? "opacity-55 border-dashed" : ""}
                >
                  <CardContent className="pt-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={p.type === "THANK_YOU" ? "gold" : "default"}>
                          {p.type === "THANK_YOU" ? "Teşekkür" : "Anı"}
                        </Badge>
                        <span className="text-xs font-semibold text-foreground">
                          {p.authorName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-muted">
                          {formatDateTimeTR(p.createdAt)}
                        </span>
                        {canModerate && (
                          <button
                            type="button"
                            onClick={() => toggleModeration(p)}
                            className="text-muted hover:text-primary cursor-pointer"
                            title={p.status === "VISIBLE" ? "Gizle" : "Göster"}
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
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                      {p.body}
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
