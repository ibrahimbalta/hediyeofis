"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  Gift,
  Heart,
  Lightbulb,
  Lock,
  Mail,
  MessageCircle,
  Package,
  Save,
  Sparkles,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { EmptyState, LoadingState } from "@/components/ui/states";
import { formatBudgetTR, formatDateTR } from "@/lib/format";

type DeliveryStage = "PREPARING" | "PURCHASED" | "WRAPPED" | "DELIVERED";

const DELIVERY_STEPS: Array<{ value: DeliveryStage; label: string }> = [
  { value: "PREPARING", label: "Hazırlanıyor" },
  { value: "PURCHASED", label: "Alındı" },
  { value: "WRAPPED", label: "Paketlendi" },
  { value: "DELIVERED", label: "Teslim Edildi" },
];

interface SuggestionItem {
  id: string;
  title: string;
  description: string;
  minPrice: number;
  maxPrice: number;
  generic: boolean;
}

interface ResultData {
  event: {
    id: string;
    title: string;
    eventDate: string;
    minBudget: number;
    maxBudget: number;
    currency: string;
  };
  assignment: {
    id: string;
    revealedAt: string | null;
    giftDelivered: boolean;
    deliveryStatus?: string;
    giftNote: string | null;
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

export function GiftResultClient({ eventId }: { eventId: string }) {
  const [data, setData] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [giftNote, setGiftNote] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStage>("PREPARING");
  const [saving, setSaving] = useState(false);

  const [suggestions, setSuggestions] = useState<SuggestionItem[] | null>(null);
  const [suggestionsLocked, setSuggestionsLocked] = useState(false);
  const [colorHint, setColorHint] = useState<string | undefined>();

  useEffect(() => {
    fetch(`/api/events/${eventId}/my-assignment`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.assignment) {
          setGiftNote(d.assignment.giftNote ?? "");
          const st = d.assignment.deliveryStatus;
          if (st === "PURCHASED" || st === "WRAPPED" || st === "DELIVERED") {
            setDeliveryStatus(st);
          } else {
            setDeliveryStatus(d.assignment.giftDelivered ? "DELIVERED" : "PREPARING");
          }

          fetch(`/api/events/${eventId}/suggestions`)
            .then(async (sr) => {
              if (sr.status === 402) {
                setSuggestionsLocked(true);
                return;
              }
              if (sr.ok) {
                const sd = await sr.json();
                setSuggestions(sd.items || []);
                setColorHint(sd.colorHint);
              }
            })
            .catch(() => undefined);
        }
      })
      .finally(() => setLoading(false));
  }, [eventId]);

  async function saveUpdate(nextStatus: DeliveryStage, nextNote: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${eventId}/my-assignment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          giftNote: nextNote,
          deliveryStatus: nextStatus,
        }),
      });
      if (res.ok) {
        setDeliveryStatus(nextStatus);
        toast.success("Hediye durumunuz ve notunuz güncellendi.");
      } else {
        toast.error("Kayıt sırasında bir hata oluştu.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingState message="Hediye sonucunuz yükleniyor..." />;
  }

  if (!data?.assignment) {
    return (
      <EmptyState
        icon={<Gift className="h-6 w-6" />}
        title="Henüz açıklanmış bir eşleşmeniz yok"
        description="Çekiliş tamamlandığında gizemli zarfınızı açarak eşleşmenizi görüntüleyebilirsiniz."
        action={
          <Link
            href={`/etkinlikler/${eventId}`}
            className="inline-flex items-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white"
          >
            Etkinliğe Dön
          </Link>
        }
      />
    );
  }

  const { event, assignment, receiverWishlist } = data;
  const activeIndex = DELIVERY_STEPS.findIndex((s) => s.value === deliveryStatus);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/etkinlikler/${eventId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Etkinliğe Dön
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/etkinlikler/${eventId}/mesajlar`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-muted"
          >
            <MessageCircle className="h-3.5 w-3.5 text-primary" />
            Anonim Soru Sor
          </Link>
          <Link
            href={`/etkinlikler/${eventId}/kart`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/50 bg-gold-soft px-3 py-1.5 text-xs font-semibold text-primary-deep hover:bg-gold/30"
          >
            <Mail className="h-3.5 w-3.5 text-gold-dark" />
            Dijital Kart Oluştur
          </Link>
        </div>
      </div>

      {/* Match Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-primary-deep via-primary to-[#931d41] p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row sm:items-center gap-5">
        <Avatar name={assignment.receiver.name} size="xl" variant="gold" />
        <div className="space-y-2">
          <Badge variant="gold" className="bg-white/12 text-gold border-white/20">
            <Sparkles className="h-3 w-3" />
            Bu yıl hediyeni sen alıyorsun!
          </Badge>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            {assignment.receiver.name}
          </h1>
          {(assignment.receiver.department || assignment.receiver.jobTitle) && (
            <p className="text-sm text-white/80">
              {[assignment.receiver.department, assignment.receiver.jobTitle]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          <div className="flex flex-wrap gap-2 pt-1 text-xs">
            <span className="rounded-full bg-white/15 px-3 py-1 border border-white/20">
              Bütçe: {formatBudgetTR(event.minBudget, event.maxBudget, event.currency)}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 border border-white/20">
              Teslim: {formatDateTR(event.eventDate)}
            </span>
          </div>
        </div>
      </div>

      {/* Delivery Status Stepper */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            Hediye Teslimat Durumu
          </CardTitle>
          <CardDescription>
            Adımınızı güncelleyin; yönetici yalnızca genel ilerleme sayısını görür, eşleşmeniz gizli kalır.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DELIVERY_STEPS.map((st, idx) => {
              const reached = idx <= activeIndex;
              const current = st.value === deliveryStatus;
              return (
                <button
                  key={st.value}
                  type="button"
                  disabled={saving}
                  onClick={() => saveUpdate(st.value, giftNote)}
                  className={`rounded-xl p-3 text-left border transition-all cursor-pointer ${
                    current
                      ? "bg-primary text-white border-primary shadow-sm"
                      : reached
                        ? "bg-gold-soft text-primary-deep border-gold/50"
                        : "bg-background text-muted border-border hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span>{idx + 1}.</span>
                    {reached && <Check className="h-3.5 w-3.5" />}
                  </div>
                  <div className="text-xs font-semibold mt-1">{st.label}</div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Wishlist Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-accent" />
            Hediye Tercihleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          {receiverWishlist ? (
            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-xl bg-background p-3.5 border border-border">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Hobiler
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.hobbies || "Belirtilmedi"}
                </dd>
              </div>
              <div className="rounded-xl bg-background p-3.5 border border-border">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  İlgi Alanları
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.interests || "Belirtilmedi"}
                </dd>
              </div>
              <div className="rounded-xl bg-background p-3.5 border border-border">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Sevdiği Renkler
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.favoriteColors || "Belirtilmedi"}
                </dd>
              </div>
              <div className="rounded-xl bg-background p-3.5 border border-border">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-success">
                  Hediye Önerileri
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.desiredGifts || "Belirtilmedi"}
                </dd>
              </div>
              <div className="rounded-xl bg-error-soft p-3.5 border border-error/25 sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-error">
                  Sevmediği Hediyeler / Alerjiler
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.dislikedGifts || "Belirtilmedi"}
                </dd>
              </div>
              {receiverWishlist.giftNote && (
                <div className="rounded-xl bg-gold-soft/70 p-3.5 border border-gold/45 sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-primary-deep">
                    Notu
                  </dt>
                  <dd className="mt-1 text-foreground italic">
                    &ldquo;{receiverWishlist.giftNote}&rdquo;
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-sm text-muted">
              Çalışma arkadaşınız henüz hediye tercihlerini eklememiş.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Gift Suggestion Assistant */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-gold-dark" />
                Hediye Öneri Asistanı
              </CardTitle>
              <CardDescription>
                Tercihlere ve etkinlik bütçesine göre kural tabanlı öneriler
              </CardDescription>
            </div>
            {suggestionsLocked && (
              <Badge variant="gold">
                <Lock className="h-3 w-3" /> PRO
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {suggestionsLocked ? (
            <p className="text-xs text-muted">
              Hediye Öneri Asistanı Profesyonel (PRO) ve Kurumsal paketlerde aktiftir.
            </p>
          ) : suggestions && suggestions.length > 0 ? (
            <div className="space-y-3">
              {colorHint && (
                <p className="text-xs font-medium text-primary bg-gold-soft/60 border border-gold/40 rounded-xl px-3 py-2">
                  {colorHint}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {suggestions.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-border bg-background p-3.5 space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-foreground">{item.title}</p>
                      <span className="text-[11px] font-semibold text-primary whitespace-nowrap tabular-nums">
                        {item.minPrice}–{item.maxPrice} TL
                      </span>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted">Öneriler hazırlanıyor…</p>
          )}
        </CardContent>
      </Card>

      {/* Personal Note */}
      <Card>
        <CardHeader>
          <CardTitle>Kendi Hediye Notum</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveUpdate(deliveryStatus, giftNote);
            }}
            className="space-y-4"
          >
            <Textarea
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="Hediye fikrinizi veya kendinize hatırlatıcınızı buraya yazabilirsiniz..."
            />
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              Notu Kaydet
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
