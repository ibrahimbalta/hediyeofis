import Link from "next/link";
import { EventStatus, ParticipantStatus } from "@prisma/client";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Gift,
  Heart,
  History,
  Mail,
  Sparkles,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CountdownBadge } from "@/components/ui/CountdownBadge";
import { EventCard } from "@/components/events/EventCard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { getServerI18n } from "@/lib/i18n/server";
import { formatBudgetTR, formatDateTR } from "@/lib/format";

export default async function EmployeeDashboardPage() {
  const [{ user, company, unreadNotifications }, { t }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);
  const e = t.employeeDashboard;

  if (!company) return null;

  const events = await prisma.event.findMany({
    where: { companyId: company.id },
    include: {
      participants: { where: { userId: user.id } },
      wishlists: { where: { userId: user.id } },
      assignments: { where: { giverId: user.id } },
      _count: {
        select: {
          participants: { where: { status: ParticipantStatus.JOINED } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const activeEvents = events.filter(
    (e) => e.status === EventStatus.OPEN || e.status === EventStatus.DRAWN
  );
  const pastEvents = events.filter(
    (e) => e.status === EventStatus.COMPLETED || e.status === EventStatus.CANCELLED
  );

  const activeEvent = activeEvents[0] ?? null;
  const myParticipation = activeEvent?.participants[0]?.status ?? null;
  const hasWishlist = (activeEvent?.wishlists.length ?? 0) > 0;
  const myAssignment = activeEvent?.assignments[0] ?? null;

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle={e.title}
      breadcrumbs={[{ label: company.name }, { label: e.title }]}
    >
      <div className="space-y-6">
        {/* Warm Personal Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
              {company.name} · Hediye Ofis
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
              {e.greetingPrefix} {user.name.split(" ")[0]}, {e.greetingSuffix}
            </h1>
            <p className="text-sm text-muted">{e.subtitle}</p>
          </div>
          <Link
            href="/gecmis"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors self-start sm:self-auto"
          >
            <History className="h-4 w-4 text-primary" />
            {e.historyBtn} ({pastEvents.length})
          </Link>
        </div>

        {/* Active Event Experience */}
        {activeEvent ? (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left: Main Event + Statuses */}
            <div className="lg:col-span-7 space-y-5">
              <Card className="p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant={
                      activeEvent.status === EventStatus.DRAWN ? "burgundy" : "gold"
                    }
                  >
                    {activeEvent.status === EventStatus.DRAWN
                      ? e.statusDrawn
                      : e.statusOpen}
                  </Badge>
                  <CountdownBadge
                    targetDate={
                      activeEvent.status === EventStatus.DRAWN
                        ? activeEvent.eventDate.toISOString()
                        : activeEvent.drawDate.toISOString()
                    }
                    label={
                      activeEvent.status === EventStatus.DRAWN
                        ? e.countdownGiftDay
                        : e.countdownDraw
                    }
                  />
                </div>

                <div className="space-y-2">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
                    {activeEvent.title}
                  </h2>
                  {activeEvent.description && (
                    <p className="text-sm text-muted leading-relaxed">
                      {activeEvent.description}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-background p-3.5 border border-border">
                    <div className="flex items-center gap-1.5 text-xs text-muted">
                      <Wallet className="h-3.5 w-3.5 text-gold-dark" />
                      Hediye Bütçesi
                    </div>
                    <div className="text-sm font-bold text-foreground mt-1 tabular-nums">
                      {formatBudgetTR(
                        activeEvent.minBudget,
                        activeEvent.maxBudget,
                        activeEvent.currency
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl bg-background p-3.5 border border-border">
                    <div className="flex items-center gap-1.5 text-xs text-muted">
                      <CalendarDays className="h-3.5 w-3.5 text-primary" />
                      Hediye Teslim Günü
                    </div>
                    <div className="text-sm font-bold text-foreground mt-1">
                      {formatDateTR(activeEvent.eventDate)}
                    </div>
                  </div>
                </div>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Participation Status */}
                <Card interactive className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          myParticipation === ParticipantStatus.JOINED
                            ? "text-success"
                            : "text-muted"
                        }`}
                      />
                      Katılım Durumum
                    </div>
                    <p className="text-base font-bold text-foreground">
                      {myParticipation === ParticipantStatus.JOINED
                        ? "Etkinliğe Katıldın"
                        : myParticipation === ParticipantStatus.DECLINED
                          ? "Katılım İptal Edildi"
                          : "Katılım Bekleniyor"}
                    </p>
                    <p className="text-xs text-muted">
                      Toplam {activeEvent._count.participants} çalışma arkadaşın katılıyor.
                    </p>
                  </div>
                  <Link
                    href={`/etkinlikler/${activeEvent.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
                  >
                    Etkinlik Detayı
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Card>

                {/* Wishlist Card */}
                <Card interactive className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                      <Heart className="h-4 w-4 text-accent" />
                      Hediye Tercihlerim
                    </div>
                    <p className="text-base font-bold text-foreground">
                      {hasWishlist ? "Tercihlerin Kayıtlı" : "Henüz Doldurulmadı"}
                    </p>
                    <p className="text-xs text-muted">
                      Yalnızca sana hediye alacak çalışma arkadaşına görünür.
                    </p>
                  </div>
                  <Link
                    href={`/etkinlikler/${activeEvent.id}/tercihler`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gold/60 bg-gold-soft px-4 py-2 text-xs font-semibold text-primary-deep hover:bg-gold/30 transition-colors"
                  >
                    {hasWishlist ? "Tercihlerimi Güncelle" : "Tercihlerimi Ekle"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Card>
              </div>
            </div>

            {/* Right: Prominent Signature Mystery Envelope Card */}
            <div className="lg:col-span-5">
              <div className="h-full rounded-3xl bg-gradient-to-br from-primary-deep via-primary to-[#931d41] p-7 text-white flex flex-col justify-between gap-6 shadow-xl relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gold/15 blur-2xl"
                />

                <div className="space-y-4 relative z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-gold border border-white/15">
                    <Mail className="h-3.5 w-3.5" />
                    Gizemli Zarf
                  </span>

                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/12 border border-gold/50 shadow-inner">
                    <Gift className="h-8 w-8 text-gold" />
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold leading-snug">
                      {myAssignment
                        ? myAssignment.revealedAt
                          ? "Gizli eşleşmen seni bekliyor!"
                          : "Senin için küçük bir sürprizimiz var!"
                        : "Çekiliş için geri sayım başladı"}
                    </h2>
                    <p className="text-sm text-white/80 leading-relaxed">
                      {myAssignment
                        ? myAssignment.revealedAt
                          ? "Hediye alacağın arkadaşının tercihlerini, notlarını ve teslim durumunu istediğin zaman görüntüleyebilirsin."
                          : "Gizli çekiliş tamamlandı! Altın mühürlü zarfını aç ve bu yıl kime hediye alacağını keşfet."
                        : "Şirket yöneticin çekilişi başlattığında gizemli zarfın tam burada açılmaya hazır olacak."}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 space-y-2.5 pt-2">
                  {myAssignment ? (
                    <>
                      <Link
                        href={
                          myAssignment.revealedAt
                            ? `/etkinlikler/${activeEvent.id}/sonuc`
                            : `/etkinlikler/${activeEvent.id}/zarf`
                        }
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3.5 text-sm font-bold text-primary-deep hover:bg-[#cca95c] transition-colors shadow-lg"
                      >
                        <Sparkles className="h-4 w-4" />
                        {myAssignment.revealedAt ? "Hediye Sonucumu Gör" : "Zarfı Aç"}
                      </Link>
                      {myAssignment.revealedAt && (
                        <Link
                          href={`/etkinlikler/${activeEvent.id}/zarf`}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                        >
                          Zarf Animasyonunu Tekrar İzle
                        </Link>
                      )}
                    </>
                  ) : (
                    <Link
                      href={`/etkinlikler/${activeEvent.id}/bekleme`}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 border border-white/20 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/25 transition-colors"
                    >
                      <Clock className="h-4 w-4 text-gold" />
                      Çekiliş Bekleme Ekranı
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={<Gift className="h-6 w-6" />}
            title="Şu anda aktif bir hediyeleşme etkinliği yok"
            description="Şirket yöneticiniz yeni bir etkinlik başlattığında anında e-posta ve uygulama içi bildirim alacaksınız."
          />
        )}

        {/* Other Active Events */}
        {activeEvents.length > 1 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-foreground">Diğer Aktif Etkinlikler</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {activeEvents.slice(1).map((ev) => (
                <EventCard
                  key={ev.id}
                  id={ev.id}
                  title={ev.title}
                  description={ev.description}
                  status={ev.status}
                  eventDate={ev.eventDate}
                  minBudget={ev.minBudget}
                  maxBudget={ev.maxBudget}
                  currency={ev.currency}
                  joinedCount={ev._count.participants}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
