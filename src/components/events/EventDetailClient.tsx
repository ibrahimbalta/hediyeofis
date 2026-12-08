"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Ban,
  Bell,
  CheckCircle2,
  Clock,
  Gift,
  Heart,
  Lock,
  Mail,
  Shuffle,
  Sparkles,
  Trash2,
  Tv,
  Users,
} from "lucide-react";
import { CountdownBadge } from "@/components/ui/CountdownBadge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";

interface EventDetailResponse {
  event: {
    id: string;
    companyId: string;
    companyName: string;
    title: string;
    description: string | null;
    eventDate: string;
    drawDate: string;
    joinDeadline: string;
    minBudget: number;
    maxBudget: number;
    currency: string;
    status: string;
    drawLockedAt: string | null;
    createdBy: { id: string; name: string };
  };
  isAdmin: boolean;
  stats: {
    totalCompanyMembers: number;
    joinedCount: number;
    notJoinedCount: number;
    wishlistCount: number;
    revealedCount: number;
    deliveredCount: number;
  };
  myStatus: {
    participation: string | null;
    hasWishlist: boolean;
    hasAssignment: boolean;
    revealedAt: string | null;
    giftDelivered: boolean;
  };
  participants: Array<{
    userId: string;
    name: string;
    email?: string;
    department: string | null;
    jobTitle: string | null;
    status: string;
    hasWishlist: boolean;
  }>;
  exclusions: Array<{
    id: string;
    giver: { id: string; name: string };
    excludedReceiver: { id: string; name: string };
    reason: string | null;
  }>;
}

export function EventDetailClient({ eventId }: { eventId: string }) {
  const router = useRouter();
  const { locale } = useI18n();
  const [data, setData] = useState<EventDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [drawDialogOpen, setDrawDialogOpen] = useState(false);

  const [giverId, setGiverId] = useState("");
  const [excludedReceiverId, setExcludedReceiverId] = useState("");
  const [reason, setReason] = useState("");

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
          errLoad: "Etkinlik yüklenemedi.",
          errAction: "İşlem başarısız.",
          errDraw: "Çekiliş başlatılamadı.",
          errExcl: "Yasaklı eşleşme eklenemedi.",
          okExclAdd: "Yasaklı eşleşme kuralı eklendi.",
          okExclDel: "Yasaklı eşleşme kuralı kaldırıldı.",
          errRemind: "Hatırlatma gönderilemedi.",
          okComplete: "Etkinlik tamamlandı olarak işaretlendi.",
          loading: "Etkinlik detayları yükleniyor...",
          errTitle: "Etkinlik görüntülenemiyor",
          errFallback: "Etkinlik bulunamadı veya erişim yetkiniz yok.",
          backPanel: "Panele Dön",
          statusDrawn: "Çekiliş Tamamlandı",
          statusCompleted: "Etkinlik Sonlandı",
          statusOpen: "Katılıma Açık",
          cdGift: "Hediye Gününe",
          cdDraw: "Çekilişe",
          budget: "Bütçe Aralığı:",
          joinDeadline: "Katılım Son:",
          drawDate: "Çekiliş Tarihi:",
          eventDate: "Teslim Günü:",
          progressLabel: (j: number, t: number, w: number) =>
            `Katılım İlerlemesi (${j} / ${t} çalışan · ${w} tercih girildi)`,
          decline: "Katılımı İptal Et",
          join: "Etkinliğe Katıl",
          editWishlist: "Tercihlerimi Düzenle",
          addWishlist: "Hediye Tercihlerimi Gir",
          waiting: "Bekleme Ekranı",
          reopenEnvelope: "Gizemli Zarfı Tekrar Aç",
          openEnvelope: "Zarfı Aç!",
          myResult: "Hediye Sonucum",
          secretMessages: "Gizli Mesajlar",
          digitalCard: "Dijital Kart",
          myWishlist: "Tercihlerim",
          community: "Topluluk Panosu",
          adminTitle: "Yönetici Kontrolleri",
          adminPrivacy: "Gizlilik ilkesi gereği yönetici dahil hiç kimse diğer eşleşmeleri göremez.",
          remindJoin: "Katılım Hatırlat",
          startDraw: (n: number) => `Gizli Çekilişi Başlat (${n} Kişi)`,
          drawModalTitle: "Gizli Çekilişi Başlat",
          drawModalDescPre: "için kriptografik gizli eşleştirme yapılacak. Çekiliş tamamlandığında sonuçlar kilitlenir, değiştirilemez ve tüm katılımcılara gizemli zarf bildirimi gönderilir.",
          participantsWord: "katılımcı",
          cancel: "Vazgeç",
          confirmDraw: "Onayla ve Çekilişi Başlat",
          remindDelivery: "Teslim Hatırlat",
          completeEvent: "Etkinliği Tamamla",
          exclusionsTitle: "Yasaklı Eşleşmeler (İsteğe Bağlı)",
          giverPlaceholder: "Hediye Verecek Kişi",
          receiverPlaceholder: "Eşleşmeyeceği Kişi",
          reasonPlaceholder: "Sebep",
          addBtn: "Ekle",
          notMatchWith: "ile eşleşmesin",
          deleteRule: "Kuralı sil",
          participantsTitle: "Katılımcılar",
          noParticipants: "Henüz katılımcı bulunmuyor.",
          teamMember: "Ekip Üyesi",
          wishlistBadge: "Tercih",
          joinedBadge: "Katıldı",
          declinedBadge: "Katılmıyor",
        }
      : locale === "de"
        ? {
            errLoad: "Event konnte nicht geladen werden.",
            errAction: "Aktion fehlgeschlagen.",
            errDraw: "Auslosung konnte nicht gestartet werden.",
            errExcl: "Ausschlussregel konnte nicht hinzugefügt werden.",
            okExclAdd: "Ausschlussregel hinzugefügt.",
            okExclDel: "Ausschlussregel entfernt.",
            errRemind: "Erinnerung konnte nicht gesendet werden.",
            okComplete: "Event als abgeschlossen markiert.",
            loading: "Event-Details werden geladen...",
            errTitle: "Event nicht verfügbar",
            errFallback: "Event nicht gefunden oder kein Zugriff.",
            backPanel: "Zurück zum Panel",
            statusDrawn: "Ausgelost",
            statusCompleted: "Abgeschlossen",
            statusOpen: "Offen für Teilnahme",
            cdGift: "Bis zum Geschenketag",
            cdDraw: "Bis zur Auslosung",
            budget: "Budgetrahmen:",
            joinDeadline: "Anmeldeschluss:",
            drawDate: "Auslosungsdatum:",
            eventDate: "Übergabetag:",
            progressLabel: (j: number, t: number, w: number) =>
              `Teilnahmefortschritt (${j} / ${t} Mitarbeitende · ${w} Wunschlisten)`,
            decline: "Teilnahme absagen",
            join: "Am Event teilnehmen",
            editWishlist: "Wünsche bearbeiten",
            addWishlist: "Geschenkwünsche angeben",
            waiting: "Wartebereich",
            reopenEnvelope: "Umschlag erneut öffnen",
            openEnvelope: "Umschlag öffnen!",
            myResult: "Mein Ergebnis",
            secretMessages: "Geheime Nachrichten",
            digitalCard: "Digitale Karte",
            myWishlist: "Meine Wünsche",
            community: "Team-Pinnwand",
            adminTitle: "Admin-Steuerung",
            adminPrivacy: "Aus Datenschutzgründen sieht niemand — auch keine Admins — fremde Zuordnungen.",
            remindJoin: "Teilnahme erinnern",
            startDraw: (n: number) => `Auslosung starten (${n} Pers.)`,
            drawModalTitle: "Geheime Auslosung starten",
            drawModalDescPre: "werden kryptografisch zugeordnet. Nach der Auslosung sind die Ergebnisse gesperrt und alle erhalten ihren geheimen Umschlag.",
            participantsWord: "Teilnehmende",
            cancel: "Abbrechen",
            confirmDraw: "Bestätigen & auslosen",
            remindDelivery: "Übergabe erinnern",
            completeEvent: "Event abschließen",
            exclusionsTitle: "Ausschlussregeln (Optional)",
            giverPlaceholder: "Schenkende Person",
            receiverPlaceholder: "Ausgeschlossene Person",
            reasonPlaceholder: "Grund",
            addBtn: "Hinzufügen",
            notMatchWith: "nicht zuordnen",
            deleteRule: "Regel löschen",
            participantsTitle: "Teilnehmende",
            noParticipants: "Noch keine Teilnehmenden.",
            teamMember: "Teammitglied",
            wishlistBadge: "Wünsche",
            joinedBadge: "Dabei",
            declinedBadge: "Abgesagt",
          }
        : {
            errLoad: "Could not load event.",
            errAction: "Action failed.",
            errDraw: "Could not start the draw.",
            errExcl: "Could not add exclusion rule.",
            okExclAdd: "Exclusion rule added.",
            okExclDel: "Exclusion rule removed.",
            errRemind: "Could not send reminder.",
            okComplete: "Event marked as completed.",
            loading: "Loading event details...",
            errTitle: "Event unavailable",
            errFallback: "Event not found or you don't have permission to view it.",
            backPanel: "Back to Panel",
            statusDrawn: "Draw Completed",
            statusCompleted: "Completed",
            statusOpen: "Open to Join",
            cdGift: "Until Exchange Day",
            cdDraw: "Until Draw",
            budget: "Budget Range:",
            joinDeadline: "Join Deadline:",
            drawDate: "Draw Date:",
            eventDate: "Exchange Day:",
            progressLabel: (j: number, t: number, w: number) =>
              `Participation Progress (${j} / ${t} employees · ${w} wishlists filled)`,
            decline: "Cancel Participation",
            join: "Join Event",
            editWishlist: "Edit My Preferences",
            addWishlist: "Fill Gift Preferences",
            waiting: "Waiting Room",
            reopenEnvelope: "Re-open Mystery Envelope",
            openEnvelope: "Open Envelope!",
            myResult: "My Match & Gift",
            secretMessages: "Secret Messages",
            digitalCard: "Digital Card",
            myWishlist: "My Preferences",
            community: "Community Wall",
            adminTitle: "Admin Controls",
            adminPrivacy: "By our zero-knowledge privacy design, no one — not even admins — can view other matches.",
            remindJoin: "Remind to Join",
            startDraw: (n: number) => `Start Secret Draw (${n} People)`,
            drawModalTitle: "Start Secret Draw",
            drawModalDescPre: "will be matched cryptographically. Once completed, assignments are sealed permanently and everyone receives their mystery envelope notification.",
            participantsWord: "participants",
            cancel: "Cancel",
            confirmDraw: "Confirm & Start Draw",
            remindDelivery: "Remind Delivery",
            completeEvent: "Complete Event",
            exclusionsTitle: "Exclusion Rules (Optional)",
            giverPlaceholder: "Gift Giver",
            receiverPlaceholder: "Cannot Match With",
            reasonPlaceholder: "Reason",
            addBtn: "Add",
            notMatchWith: "cannot match with",
            deleteRule: "Delete rule",
            participantsTitle: "Participants",
            noParticipants: "No participants yet.",
            teamMember: "Team Member",
            wishlistBadge: "Wishlist",
            joinedBadge: "Joined",
            declinedBadge: "Declined",
          };

  async function loadEvent() {
    try {
      const res = await fetch(`/api/events/${eventId}`);
      const json = await res.json();
      if (!res.ok) {
        setLoadError(json.error || c.errLoad);
        return;
      }
      setData(json);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  async function handleParticipate(status: "JOINED" | "DECLINED") {
    setActionLoading(status);
    try {
      const res = await fetch(`/api/events/${eventId}/participate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || c.errAction);
      } else {
        toast.success(json.message);
        await loadEvent();
      }
    } finally {
      setActionLoading(null);
    }
  }

  async function handleStartDraw() {
    setActionLoading("DRAW");
    try {
      const res = await fetch(`/api/events/${eventId}/draw`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || c.errDraw);
      } else {
        setDrawDialogOpen(false);
        toast.success(json.message);
        await loadEvent();
        router.refresh();
      }
    } finally {
      setActionLoading(null);
    }
  }

  async function handleAddExclusion(e: React.FormEvent) {
    e.preventDefault();
    if (!giverId || !excludedReceiverId) return;
    setActionLoading("EXCLUSION");
    try {
      const res = await fetch(`/api/events/${eventId}/exclusions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ giverId, excludedReceiverId, reason }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || c.errExcl);
      } else {
        setGiverId("");
        setExcludedReceiverId("");
        setReason("");
        toast.success(c.okExclAdd);
        await loadEvent();
      }
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDeleteExclusion(exclusionId: string) {
    await fetch(
      `/api/events/${eventId}/exclusions?exclusionId=${encodeURIComponent(exclusionId)}`,
      { method: "DELETE" }
    );
    toast.success(c.okExclDel);
    await loadEvent();
  }

  async function handleSendReminder(type: "JOIN_REMINDER" | "GIFT_DELIVERY_REMINDER") {
    setActionLoading(type);
    try {
      const res = await fetch(`/api/events/${eventId}/reminders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(json.message);
      } else {
        toast.error(json.error || c.errRemind);
      }
    } finally {
      setActionLoading(null);
    }
  }

  async function handleCompleteEvent() {
    setActionLoading("COMPLETE");
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "COMPLETED" }),
      });
      if (res.ok) {
        toast.success(c.okComplete);
        await loadEvent();
      }
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return <LoadingState message={c.loading} />;
  }

  if (!data) {
    return (
      <ErrorState
        title={c.errTitle}
        message={loadError || c.errFallback}
        action={
          <Link href="/panel" className="text-xs font-semibold text-primary hover:underline">
            {c.backPanel}
          </Link>
        }
      />
    );
  }

  const { event, isAdmin, stats, myStatus, participants, exclusions } = data;
  const isOpen = event.status === "OPEN" || event.status === "DRAFT";
  const isDrawn = event.status === "DRAWN" || event.status === "COMPLETED";
  const joinedParticipants = participants.filter((p) => p.status === "JOINED");
  const participationPercent =
    stats.totalCompanyMembers > 0
      ? Math.round((stats.joinedCount / stats.totalCompanyMembers) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header Spotlight Card */}
      <Card className="p-6 sm:p-8 space-y-6 border-gold/40">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  event.status === "DRAWN"
                    ? "burgundy"
                    : event.status === "COMPLETED"
                      ? "success"
                      : "gold"
                }
              >
                {event.status === "DRAWN"
                  ? c.statusDrawn
                  : event.status === "COMPLETED"
                    ? c.statusCompleted
                    : c.statusOpen}
              </Badge>
              <CountdownBadge
                targetDate={isDrawn ? event.eventDate : event.drawDate}
                label={isDrawn ? c.cdGift : c.cdDraw}
              />
            </div>

            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
              {event.title}
            </h1>
            {event.description && (
              <p className="text-sm text-muted max-w-2xl leading-relaxed">
                {event.description}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-background p-4 border border-border text-xs space-y-2 min-w-[240px]">
            <div className="flex justify-between gap-4">
              <span className="text-muted">{c.budget}</span>
              <strong className="text-foreground tabular-nums">
                {fmtBudget(event.minBudget, event.maxBudget, event.currency)}
              </strong>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">{c.joinDeadline}</span>
              <strong className="text-foreground">{fmtDate(event.joinDeadline)}</strong>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">{c.drawDate}</span>
              <strong className="text-foreground">{fmtDate(event.drawDate)}</strong>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">{c.eventDate}</span>
              <strong className="text-foreground">{fmtDate(event.eventDate)}</strong>
            </div>
          </div>
        </div>

        <ProgressBar
          value={participationPercent}
          label={c.progressLabel(stats.joinedCount, stats.totalCompanyMembers, stats.wishlistCount)}
          showPercent
          tone={isDrawn ? "success" : "primary"}
        />

        {/* Action Buttons */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 pt-2 border-t border-border">
          {isOpen && (
            <>
              {myStatus.participation === "JOINED" ? (
                <Button
                  variant="outline"
                  loading={actionLoading === "DECLINED"}
                  onClick={() => handleParticipate("DECLINED")}
                  className="w-full sm:w-auto min-h-11 justify-center"
                >
                  {c.decline}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  loading={actionLoading === "JOINED"}
                  onClick={() => handleParticipate("JOINED")}
                  className="w-full sm:w-auto min-h-11 justify-center"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {c.join}
                </Button>
              )}

              <Link
                href={`/etkinlikler/${event.id}/tercihler`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-gold/60 bg-gold-soft px-3.5 py-2.5 text-center text-sm font-semibold text-primary-deep hover:bg-gold/30 transition-colors"
              >
                <Heart className="h-4 w-4 shrink-0 text-accent" />
                {myStatus.hasWishlist ? c.editWishlist : c.addWishlist}
              </Link>

              <Link
                href={`/etkinlikler/${event.id}/bekleme`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                <Clock className="h-4 w-4 shrink-0 text-primary" />
                {c.waiting}
              </Link>
            </>
          )}

          {isDrawn && myStatus.hasAssignment && (
            <>
              <Link
                href={`/etkinlikler/${event.id}/zarf`}
                className="col-span-2 sm:col-span-1 inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-center text-sm font-bold text-white shadow-sm hover:bg-primary-deep transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                {myStatus.revealedAt ? c.reopenEnvelope : c.openEnvelope}
              </Link>
              <Link
                href={`/etkinlikler/${event.id}/sonuc`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                <Gift className="h-4 w-4 shrink-0 text-primary" />
                {c.myResult}
              </Link>
              <Link
                href={`/etkinlikler/${event.id}/mesajlar`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                {c.secretMessages}
              </Link>
              <Link
                href={`/etkinlikler/${event.id}/kart`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-gold/60 bg-gold-soft px-3.5 py-2.5 text-center text-sm font-semibold text-primary-deep hover:bg-gold/30 transition-colors"
              >
                {c.digitalCard}
              </Link>
              <Link
                href={`/etkinlikler/${event.id}/tercihler`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                <Heart className="h-4 w-4 shrink-0 text-accent" />
                {c.myWishlist}
              </Link>
            </>
          )}

          <Link
            href={`/etkinlikler/${event.id}/topluluk`}
            className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            {c.community}
          </Link>

          <Link
            href={`/etkinlikler/${event.id}/tv`}
            className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/35 bg-primary/8 px-3.5 py-2.5 text-center text-sm font-semibold text-primary-deep hover:bg-primary/15 transition-colors"
          >
            <Tv className="h-4 w-4 shrink-0 text-primary" />
            {locale === "tr" ? "TV / Ekran Modu" : locale === "de" ? "TV-Modus" : "TV Screen Mode"}
          </Link>
        </div>
      </Card>

      {/* Admin Controls */}
      {isAdmin && (
        <Card className="border-primary/20">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gold-dark" />
                  {c.adminTitle}
                </CardTitle>
                <CardDescription className="flex items-center gap-1 mt-1">
                  <Lock className="h-3.5 w-3.5 text-success" />
                  {c.adminPrivacy}
                </CardDescription>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">
                {isOpen && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={actionLoading === "JOIN_REMINDER"}
                      onClick={() => handleSendReminder("JOIN_REMINDER")}
                    >
                      <Bell className="h-3.5 w-3.5" />
                      {c.remindJoin}
                    </Button>

                    <Dialog open={drawDialogOpen} onOpenChange={setDrawDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          variant="accent"
                          disabled={stats.joinedCount < 2}
                        >
                          <Shuffle className="h-4 w-4" />
                          {c.startDraw(stats.joinedCount)}
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{c.drawModalTitle}</DialogTitle>
                          <DialogDescription>
                            <strong>
                              {stats.joinedCount} {c.participantsWord}
                            </strong>{" "}
                            {c.drawModalDescPre}
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setDrawDialogOpen(false)}
                          >
                            {c.cancel}
                          </Button>
                          <Button
                            variant="accent"
                            loading={actionLoading === "DRAW"}
                            onClick={handleStartDraw}
                          >
                            <Shuffle className="h-4 w-4" />
                            {c.confirmDraw}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </>
                )}

                {event.status === "DRAWN" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={actionLoading === "GIFT_DELIVERY_REMINDER"}
                      onClick={() => handleSendReminder("GIFT_DELIVERY_REMINDER")}
                    >
                      <Bell className="h-3.5 w-3.5" />
                      {c.remindDelivery}
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      loading={actionLoading === "COMPLETE"}
                      onClick={handleCompleteEvent}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {c.completeEvent}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardHeader>

          {isOpen && (
            <CardContent className="border-t border-border pt-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <Ban className="h-4 w-4 text-accent" />
                {c.exclusionsTitle}
              </div>

              <form onSubmit={handleAddExclusion} className="grid gap-2.5 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <Select value={giverId} onChange={(e) => setGiverId(e.target.value)}>
                    <option value="">{c.giverPlaceholder}</option>
                    {joinedParticipants.map((p) => (
                      <option key={p.userId} value={p.userId}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="sm:col-span-4">
                  <Select
                    value={excludedReceiverId}
                    onChange={(e) => setExcludedReceiverId(e.target.value)}
                  >
                    <option value="">{c.receiverPlaceholder}</option>
                    {joinedParticipants.map((p) => (
                      <option key={p.userId} value={p.userId}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={c.reasonPlaceholder}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button
                    type="submit"
                    loading={actionLoading === "EXCLUSION"}
                    disabled={!giverId || !excludedReceiverId}
                    className="w-full h-[42px]"
                  >
                    {c.addBtn}
                  </Button>
                </div>
              </form>

              {exclusions.length > 0 && (
                <div className="space-y-2">
                  {exclusions.map((ex) => (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between rounded-xl bg-background px-3.5 py-2.5 text-xs border border-border"
                    >
                      <span>
                        <strong>{ex.giver.name}</strong> →{" "}
                        <strong className="text-accent">{ex.excludedReceiver.name}</strong>{" "}
                        {c.notMatchWith}
                        {ex.reason ? ` (${ex.reason})` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteExclusion(ex.id)}
                        className="text-error hover:opacity-80 cursor-pointer"
                        aria-label={c.deleteRule}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}

      {/* Participants Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            {c.participantsTitle} ({joinedParticipants.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {participants.length === 0 ? (
            <p className="text-sm text-muted">{c.noParticipants}</p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:gap-3 sm:grid-cols-2">
              {participants.map((p) => (
                <div
                  key={p.userId}
                  className="flex min-w-0 max-w-full items-center justify-between gap-2.5 rounded-xl bg-background/70 px-3 sm:px-4 py-3 border border-border overflow-hidden"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                    <Avatar name={p.name} size="sm" variant="cream" className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {p.department || c.teamMember}
                        {p.jobTitle ? ` · ${p.jobTitle}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {p.hasWishlist && (
                      <Badge variant="gold" className="text-[10px] px-2">
                        {c.wishlistBadge}
                      </Badge>
                    )}
                    <Badge
                      variant={p.status === "JOINED" ? "success" : "error"}
                      className="text-[10px] sm:text-xs px-2"
                    >
                      {p.status === "JOINED" ? c.joinedBadge : c.declinedBadge}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
