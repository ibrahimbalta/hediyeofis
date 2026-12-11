"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  Lightbulb,
  Lock,
  Mail,
  MessageCircle,
  Package,
  Save,
  Sparkles,
  Truck,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { EmptyState, LoadingState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";
import { unpackGiftNoteWithShipping } from "@/lib/shipping";

type DeliveryStage = "PREPARING" | "PURCHASED" | "WRAPPED" | "DELIVERED";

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
  const { locale } = useI18n();
  const [data, setData] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [giftNote, setGiftNote] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStage>("PREPARING");
  const [saving, setSaving] = useState(false);

  const [suggestions, setSuggestions] = useState<SuggestionItem[] | null>(null);
  const [suggestionsLocked, setSuggestionsLocked] = useState(false);
  const [colorHint, setColorHint] = useState<string | undefined>();

  const dateLocale = locale === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";
  const fmtDate = (iso: string) =>
    new Intl.DateTimeFormat(dateLocale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  const fmtBudget = (min: number, max: number, currency: string) => {
    const sym = currency === "TRY" ? "₺" : currency === "EUR" ? "€" : currency === "USD" ? "$" : currency;
    const f = new Intl.NumberFormat(dateLocale);
    return `${f.format(min)} – ${f.format(max)} ${sym}`;
  };

  const c =
    locale === "tr"
      ? {
          steps: [
            { value: "PREPARING" as DeliveryStage, label: "Hazırlanıyor" },
            { value: "PURCHASED" as DeliveryStage, label: "Alındı" },
            { value: "WRAPPED" as DeliveryStage, label: "Paketlendi" },
            { value: "DELIVERED" as DeliveryStage, label: "Teslim Edildi" },
          ],
          saved: "Hediye durumunuz ve notunuz güncellendi.",
          errSave: "Kayıt sırasında bir hata oluştu.",
          loading: "Hediye sonucunuz yükleniyor...",
          emptyTitle: "Henüz açıklanmış bir eşleşmeniz yok",
          emptyDesc:
            "Çekiliş tamamlandığında gizemli zarfınızı açarak eşleşmenizi görüntüleyebilirsiniz.",
          back: "Etkinliğe Dön",
          askAnon: "Anonim Soru Sor",
          createCard: "Dijital Kart Oluştur",
          heroBadge: "Bu yıl hediyeni sen alıyorsun!",
          budget: "Bütçe:",
          delivery: "Teslim:",
          deliveryTitle: "Hediye Teslimat Durumu",
          deliveryDesc:
            "Adımınızı güncelleyin; yönetici yalnızca genel ilerleme sayısını görür, eşleşmeniz gizli kalır.",
          wishlistTitle: "Hediye Tercihleri",
          hobbies: "Hobiler",
          interests: "İlgi Alanları",
          colors: "Sevdiği Renkler",
          desired: "Hediye Önerileri",
          disliked: "Sevmediği Hediyeler / Alerjiler",
          noteLabel: "Notu",
          notSpecified: "Belirtilmedi",
          noWishlist: "Çalışma arkadaşınız henüz hediye tercihlerini eklememiş.",
          assistantTitle: "Hediye Öneri Asistanı",
          assistantDesc: "Tercihlere ve etkinlik bütçesine göre kural tabanlı öneriler",
          assistantLocked:
            "Hediye Öneri Asistanı Profesyonel (PRO) ve Kurumsal paketlerde aktiftir.",
          assistantLoading: "Öneriler hazırlanıyor…",
          myNoteTitle: "Kendi Hediye Notum",
          myNotePh: "Hediye fikrinizi veya kendinize hatırlatıcınızı buraya yazabilirsiniz...",
          saveNote: "Notu Kaydet",
        }
      : locale === "de"
        ? {
            steps: [
              { value: "PREPARING" as DeliveryStage, label: "In Vorbereitung" },
              { value: "PURCHASED" as DeliveryStage, label: "Gekauft" },
              { value: "WRAPPED" as DeliveryStage, label: "Verpackt" },
              { value: "DELIVERED" as DeliveryStage, label: "Übergeben" },
            ],
            saved: "Geschenkstatus und Notiz aktualisiert.",
            errSave: "Fehler beim Speichern.",
            loading: "Dein Ergebnis wird geladen...",
            emptyTitle: "Noch keine Zuordnung verfügbar",
            emptyDesc:
              "Sobald die Auslosung abgeschlossen ist, kannst du deinen geheimen Umschlag öffnen.",
            back: "Zurück zum Event",
            askAnon: "Anonym fragen",
            createCard: "Digitale Karte erstellen",
            heroBadge: "Du beschenkst in dieser Runde:",
            budget: "Budget:",
            delivery: "Übergabe:",
            deliveryTitle: "Geschenk-Fortschritt",
            deliveryDesc:
              "Aktualisiere deinen Status — Admins sehen nur die Gesamtzahl, dein Match bleibt geheim.",
            wishlistTitle: "Geschenkwünsche",
            hobbies: "Hobbys",
            interests: "Interessen",
            colors: "Lieblingsfarben",
            desired: "Geschenkideen",
            disliked: "Abneigungen / Allergien",
            noteLabel: "Notiz",
            notSpecified: "Nicht angegeben",
            noWishlist: "Dein Teammitglied hat noch keine Wunschliste eingetragen.",
            assistantTitle: "Geschenk-Assistent",
            assistantDesc: "Passende Ideen basierend auf Interessen und Event-Budget",
            assistantLocked:
              "Der Geschenk-Assistent ist in den Paketen Professional (PRO) und Enterprise enthalten.",
            assistantLoading: "Vorschläge werden geladen…",
            myNoteTitle: "Meine persönliche Notiz",
            myNotePh: "Notiere dir hier deine Geschenkidee oder Erinnerung...",
            saveNote: "Notiz speichern",
          }
        : {
            steps: [
              { value: "PREPARING" as DeliveryStage, label: "Preparing" },
              { value: "PURCHASED" as DeliveryStage, label: "Purchased" },
              { value: "WRAPPED" as DeliveryStage, label: "Wrapped" },
              { value: "DELIVERED" as DeliveryStage, label: "Delivered" },
            ],
            saved: "Gift status and note updated.",
            errSave: "An error occurred while saving.",
            loading: "Loading your match details...",
            emptyTitle: "No match revealed yet",
            emptyDesc:
              "Once the draw is completed, open your mystery envelope to view your secret match.",
            back: "Back to Event",
            askAnon: "Ask Anonymously",
            createCard: "Create Digital Card",
            heroBadge: "You are gifting to:",
            budget: "Budget:",
            delivery: "Exchange:",
            deliveryTitle: "Gift Delivery Status",
            deliveryDesc:
              "Update your progress — admins only see overall counts while your match stays completely secret.",
            wishlistTitle: "Gift Preferences",
            hobbies: "Hobbies",
            interests: "Interests",
            colors: "Favorite Colors",
            desired: "Desired Gifts",
            disliked: "Dislikes / Allergies",
            noteLabel: "Personal Note",
            notSpecified: "Not specified",
            noWishlist: "Your teammate hasn't added their gift preferences yet.",
            assistantTitle: "Gift Suggestion Assistant",
            assistantDesc: "Smart ideas tailored to their preferences and event budget",
            assistantLocked:
              "The Gift Suggestion Assistant is included in Professional (PRO) and Enterprise plans.",
            assistantLoading: "Preparing suggestions…",
            myNoteTitle: "My Private Gift Note",
            myNotePh: "Jot down your gift idea or a reminder for yourself here...",
            saveNote: "Save Note",
          };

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
        toast.success(c.saved);
      } else {
        toast.error(c.errSave);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingState message={c.loading} />;
  }

  if (!data?.assignment) {
    return (
      <EmptyState
        icon={<Gift className="h-6 w-6" />}
        title={c.emptyTitle}
        description={c.emptyDesc}
        action={
          <Link
            href={`/etkinlikler/${eventId}`}
            className="inline-flex items-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white"
          >
            {c.back}
          </Link>
        }
      />
    );
  }

  const { event, assignment, receiverWishlist } = data;
  const activeIndex = c.steps.findIndex((s) => s.value === deliveryStatus);

  return (
    <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link
          href={`/etkinlikler/${eventId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {c.back}
        </Link>
        <div className="grid grid-cols-2 sm:flex items-stretch gap-2.5 w-full sm:w-auto">
          <Link
            href={`/etkinlikler/${eventId}/mesajlar`}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted text-center"
          >
            <MessageCircle className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">{c.askAnon}</span>
          </Link>
          <Link
            href={`/etkinlikler/${eventId}/kart`}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-gold/50 bg-gold-soft px-3 py-2 text-xs font-semibold text-primary-deep hover:bg-gold/30 text-center"
          >
            <Mail className="h-3.5 w-3.5 text-gold-dark shrink-0" />
            <span className="truncate">{c.createCard}</span>
          </Link>
        </div>
      </div>

      {/* Match Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-primary-deep via-primary to-[#931d41] p-5 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
        <Avatar name={assignment.receiver.name} size="xl" variant="gold" />
        <div className="space-y-2">
          <Badge variant="gold" className="bg-white/12 text-gold border-white/20">
            <Sparkles className="h-3 w-3" />
            {c.heroBadge}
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
              {c.budget} {fmtBudget(event.minBudget, event.maxBudget, event.currency)}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 border border-white/20">
              {c.delivery} {fmtDate(event.eventDate)}
            </span>
          </div>
        </div>
      </div>

      {/* Delivery Status Stepper */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            {c.deliveryTitle}
          </CardTitle>
          <CardDescription>{c.deliveryDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {c.steps.map((st, idx) => {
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
            {c.wishlistTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {receiverWishlist ? (
            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-xl bg-background p-3.5 border border-border">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {c.hobbies}
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.hobbies || c.notSpecified}
                </dd>
              </div>
              <div className="rounded-xl bg-background p-3.5 border border-border">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {c.interests}
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.interests || c.notSpecified}
                </dd>
              </div>
              <div className="rounded-xl bg-background p-3.5 border border-border">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {c.colors}
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.favoriteColors || c.notSpecified}
                </dd>
              </div>
              <div className="rounded-xl bg-background p-3.5 border border-border">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-success">
                  {c.desired}
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.desiredGifts || c.notSpecified}
                </dd>
              </div>
              <div className="rounded-xl bg-error-soft p-3.5 border border-error/25 sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-error">
                  {c.disliked}
                </dt>
                <dd className="mt-1 text-foreground">
                  {receiverWishlist.dislikedGifts || c.notSpecified}
                </dd>
              </div>
              {(() => {
                const unpacked = unpackGiftNoteWithShipping(receiverWishlist.giftNote);
                const fullShippingText = unpacked.shipping
                  ? [
                      assignment.receiver.name,
                      unpacked.shipping.address,
                      unpacked.shipping.city,
                      unpacked.shipping.phone,
                    ]
                      .filter(Boolean)
                      .join("\n")
                  : "";
                return (
                  <>
                    {unpacked.note && (
                      <div className="rounded-xl bg-gold-soft/70 p-3.5 border border-gold/45 sm:col-span-2">
                        <dt className="text-[11px] font-semibold uppercase tracking-wide text-primary-deep">
                          {c.noteLabel}
                        </dt>
                        <dd className="mt-1 text-foreground italic">
                          &ldquo;{unpacked.note}&rdquo;
                        </dd>
                      </div>
                    )}
                    {unpacked.shipping?.mode === "REMOTE" && (
                      <div className="rounded-xl bg-primary/5 p-4 border border-primary/25 sm:col-span-2 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-primary">
                            <Truck className="h-3.5 w-3.5" />
                            {locale === "tr"
                              ? "Kargo Teslimat Adresi (Uzaktan Çalışan)"
                              : locale === "de"
                                ? "Lieferadresse (Remote)"
                                : "Remote Shipping Address"}
                          </dt>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(fullShippingText);
                              toast.success(
                                locale === "tr"
                                  ? "Kargo adresi kopyalandı."
                                  : locale === "de"
                                    ? "Adresse kopiert."
                                    : "Shipping address copied."
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-surface border border-border px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-surface-muted cursor-pointer"
                          >
                            <Copy className="h-3 w-3" />
                            {locale === "tr" ? "Adresi Kopyala" : locale === "de" ? "Kopieren" : "Copy Address"}
                          </button>
                        </div>
                        <dd className="text-xs text-foreground space-y-1">
                          {unpacked.shipping.city && (
                            <p className="font-semibold">{unpacked.shipping.city}</p>
                          )}
                          {unpacked.shipping.address && (
                            <p className="whitespace-pre-wrap">{unpacked.shipping.address}</p>
                          )}
                          {unpacked.shipping.phone && (
                            <p className="text-muted">{unpacked.shipping.phone}</p>
                          )}
                        </dd>
                      </div>
                    )}
                  </>
                );
              })()}
            </dl>
          ) : (
            <p className="text-sm text-muted">{c.noWishlist}</p>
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
                {c.assistantTitle}
              </CardTitle>
              <CardDescription>{c.assistantDesc}</CardDescription>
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
            <p className="text-xs text-muted">{c.assistantLocked}</p>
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
                    className="rounded-xl border border-border bg-background p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-foreground">{item.title}</p>
                        <span className="text-[11px] font-semibold text-primary whitespace-nowrap tabular-nums">
                          {item.minPrice}–{item.maxPrice} {event.currency}
                        </span>
                      </div>
                      <p className="text-xs text-muted leading-relaxed">{item.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60">
                      {(() => {
                        const q = encodeURIComponent(item.title);
                        const amzTag = process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG?.trim();
                        const tagParam = amzTag ? `&tag=${encodeURIComponent(amzTag)}` : "";
                        const links =
                          locale === "tr"
                            ? [
                                {
                                  label: "Trendyol",
                                  href: `https://www.trendyol.com/sr?q=${q}`,
                                },
                                {
                                  label: "Hepsiburada",
                                  href: `https://www.hepsiburada.com/ara?q=${q}`,
                                },
                                {
                                  label: "Amazon.tr",
                                  href: `https://www.amazon.com.tr/s?k=${q}${tagParam}`,
                                },
                              ]
                            : locale === "de"
                              ? [
                                  {
                                    label: "Amazon.de",
                                    href: `https://www.amazon.de/s?k=${q}${tagParam}`,
                                  },
                                ]
                              : [
                                  {
                                    label: "Amazon",
                                    href: `https://www.amazon.com/s?k=${q}${tagParam}`,
                                  },
                                ];
                        return links.map((store) => (
                          <a
                            key={store.label}
                            href={store.href}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2 py-1 text-[10px] font-semibold text-primary hover:border-primary/40 hover:bg-gold-soft/50 transition-colors"
                          >
                            {store.label}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ));
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted">{c.assistantLoading}</p>
          )}
        </CardContent>
      </Card>

      {/* Personal Note */}
      <Card>
        <CardHeader>
          <CardTitle>{c.myNoteTitle}</CardTitle>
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
              placeholder={c.myNotePh}
            />
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              {c.saveNote}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
