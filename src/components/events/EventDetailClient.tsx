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
import { formatBudgetTR, formatDateTR } from "@/lib/format";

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
  const [data, setData] = useState<EventDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [drawDialogOpen, setDrawDialogOpen] = useState(false);

  const [giverId, setGiverId] = useState("");
  const [excludedReceiverId, setExcludedReceiverId] = useState("");
  const [reason, setReason] = useState("");

  async function loadEvent() {
    try {
      const res = await fetch(`/api/events/${eventId}`);
      const json = await res.json();
      if (!res.ok) {
        setLoadError(json.error || "Etkinlik yüklenemedi.");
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
        toast.error(json.error || "İşlem başarısız.");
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
        toast.error(json.error || "Çekiliş başlatılamadı.");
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
        toast.error(json.error || "Yasaklı eşleşme eklenemedi.");
      } else {
        setGiverId("");
        setExcludedReceiverId("");
        setReason("");
        toast.success("Yasaklı eşleşme kuralı eklendi.");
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
    toast.success("Yasaklı eşleşme kuralı kaldırıldı.");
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
        toast.error(json.error || "Hatırlatma gönderilemedi.");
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
        toast.success("Etkinlik tamamlandı olarak işaretlendi.");
        await loadEvent();
      }
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return <LoadingState message="Etkinlik detayları yükleniyor..." />;
  }

  if (!data) {
    return (
      <ErrorState
        title="Etkinlik görüntülenemiyor"
        message={loadError || "Etkinlik bulunamadı veya erişim yetkiniz yok."}
        action={
          <Link href="/panel" className="text-xs font-semibold text-primary hover:underline">
            Panele Dön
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
                  ? "Çekiliş Tamamlandı"
                  : event.status === "COMPLETED"
                    ? "Etkinlik Sonlandı"
                    : "Katılıma Açık"}
              </Badge>
              <CountdownBadge
                targetDate={isDrawn ? event.eventDate : event.drawDate}
                label={isDrawn ? "Hediye Gününe" : "Çekilişe"}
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
              <span className="text-muted">Bütçe Aralığı:</span>
              <strong className="text-foreground tabular-nums">
                {formatBudgetTR(event.minBudget, event.maxBudget, event.currency)}
              </strong>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Katılım Son:</span>
              <strong className="text-foreground">{formatDateTR(event.joinDeadline)}</strong>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Çekiliş Tarihi:</span>
              <strong className="text-foreground">{formatDateTR(event.drawDate)}</strong>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Teslim Günü:</span>
              <strong className="text-foreground">{formatDateTR(event.eventDate)}</strong>
            </div>
          </div>
        </div>

        <ProgressBar
          value={participationPercent}
          label={`Katılım İlerlemesi (${stats.joinedCount} / ${stats.totalCompanyMembers} çalışan · ${stats.wishlistCount} tercih girildi)`}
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
                  Katılımı İptal Et
                </Button>
              ) : (
                <Button
                  variant="primary"
                  loading={actionLoading === "JOINED"}
                  onClick={() => handleParticipate("JOINED")}
                  className="w-full sm:w-auto min-h-11 justify-center"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Etkinliğe Katıl
                </Button>
              )}

              <Link
                href={`/etkinlikler/${event.id}/tercihler`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-gold/60 bg-gold-soft px-3.5 py-2.5 text-center text-sm font-semibold text-primary-deep hover:bg-gold/30 transition-colors"
              >
                <Heart className="h-4 w-4 shrink-0 text-accent" />
                {myStatus.hasWishlist ? "Tercihlerimi Düzenle" : "Hediye Tercihlerimi Gir"}
              </Link>

              <Link
                href={`/etkinlikler/${event.id}/bekleme`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                <Clock className="h-4 w-4 shrink-0 text-primary" />
                Bekleme Ekranı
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
                {myStatus.revealedAt ? "Gizemli Zarfı Tekrar Aç" : "Zarfı Aç!"}
              </Link>
              <Link
                href={`/etkinlikler/${event.id}/sonuc`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                <Gift className="h-4 w-4 shrink-0 text-primary" />
                Hediye Sonucum
              </Link>
              <Link
                href={`/etkinlikler/${event.id}/mesajlar`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                Gizli Mesajlar
              </Link>
              <Link
                href={`/etkinlikler/${event.id}/kart`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-gold/60 bg-gold-soft px-3.5 py-2.5 text-center text-sm font-semibold text-primary-deep hover:bg-gold/30 transition-colors"
              >
                Dijital Kart
              </Link>
              <Link
                href={`/etkinlikler/${event.id}/tercihler`}
                className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                <Heart className="h-4 w-4 shrink-0 text-accent" />
                Tercihlerim
              </Link>
            </>
          )}

          <Link
            href={`/etkinlikler/${event.id}/topluluk`}
            className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-center text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            Topluluk Panosu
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
                  Yönetici Kontrolleri
                </CardTitle>
                <CardDescription className="flex items-center gap-1 mt-1">
                  <Lock className="h-3.5 w-3.5 text-success" />
                  Gizlilik ilkesi gereği yönetici dahil hiç kimse diğer eşleşmeleri göremez.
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
                      Katılım Hatırlat
                    </Button>

                    <Dialog open={drawDialogOpen} onOpenChange={setDrawDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          variant="accent"
                          disabled={stats.joinedCount < 2}
                        >
                          <Shuffle className="h-4 w-4" />
                          Gizli Çekilişi Başlat ({stats.joinedCount} Kişi)
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Gizli Çekilişi Başlat</DialogTitle>
                          <DialogDescription>
                            <strong>{stats.joinedCount} katılımcı</strong> için
                            kriptografik gizli eşleştirme yapılacak. Çekiliş
                            tamamlandığında sonuçlar kilitlenir, değiştirilemez ve tüm
                            katılımcılara gizemli zarf bildirimi gönderilir.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setDrawDialogOpen(false)}
                          >
                            Vazgeç
                          </Button>
                          <Button
                            variant="accent"
                            loading={actionLoading === "DRAW"}
                            onClick={handleStartDraw}
                          >
                            <Shuffle className="h-4 w-4" />
                            Onayla ve Çekilişi Başlat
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
                      Teslim Hatırlat
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      loading={actionLoading === "COMPLETE"}
                      onClick={handleCompleteEvent}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Etkinliği Tamamla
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
                Yasaklı Eşleşmeler (İsteğe Bağlı)
              </div>

              <form onSubmit={handleAddExclusion} className="grid gap-2.5 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <Select value={giverId} onChange={(e) => setGiverId(e.target.value)}>
                    <option value="">Hediye Verecek Kişi</option>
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
                    <option value="">Eşleşmeyeceği Kişi</option>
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
                    placeholder="Sebep"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button
                    type="submit"
                    loading={actionLoading === "EXCLUSION"}
                    disabled={!giverId || !excludedReceiverId}
                    className="w-full h-[42px]"
                  >
                    Ekle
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
                        ile eşleşmesin
                        {ex.reason ? ` (${ex.reason})` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteExclusion(ex.id)}
                        className="text-error hover:opacity-80 cursor-pointer"
                        aria-label="Kuralı sil"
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
            Katılımcılar ({joinedParticipants.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {participants.length === 0 ? (
            <p className="text-sm text-muted">Henüz katılımcı bulunmuyor.</p>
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
                        {p.department || "Ekip Üyesi"}
                        {p.jobTitle ? ` · ${p.jobTitle}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {p.hasWishlist && (
                      <Badge variant="gold" className="text-[10px] px-2">
                        Tercih
                      </Badge>
                    )}
                    <Badge
                      variant={p.status === "JOINED" ? "success" : "error"}
                      className="text-[10px] sm:text-xs px-2"
                    >
                      {p.status === "JOINED" ? "Katıldı" : "Katılmıyor"}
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
