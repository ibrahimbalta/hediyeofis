import Link from "next/link";
import { redirect } from "next/navigation";
import { EventStatus, ParticipantStatus } from "@prisma/client";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Gift,
  Mail,
  Plus,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AdminAnalyticsChart } from "@/components/dashboard/AdminAnalyticsChart";
import { EventCard } from "@/components/events/EventCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/states";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { formatBudgetTR, formatDateTR, formatDateTimeTR, getDaysRemaining } from "@/lib/format";

export default async function AdminDashboardPage() {
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  if (!company || !company.isManager) {
    redirect("/panel");
  }

  const [totalEmployees, events, recentInvitations, recentLogs] = await Promise.all([
    prisma.membership.count({
      where: { companyId: company.id, isActive: true },
    }),
    prisma.event.findMany({
      where: { companyId: company.id },
      include: {
        _count: {
          select: {
            participants: { where: { status: ParticipantStatus.JOINED } },
            wishlists: true,
            assignments: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.invitation.findMany({
      where: { companyId: company.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.auditLog.findMany({
      where: { companyId: company.id },
      include: { actor: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const activeEvents = events.filter(
    (e) => e.status === EventStatus.OPEN || e.status === EventStatus.DRAWN
  );
  const completedDraws = events.filter(
    (e) => e.status === EventStatus.DRAWN || e.status === EventStatus.COMPLETED
  ).length;
  const featuredEvent = activeEvents[0] ?? events[0] ?? null;

  const joinedCount = featuredEvent?._count.participants ?? 0;
  const notJoinedCount = featuredEvent ? Math.max(0, totalEmployees - joinedCount) : 0;
  const participationPercent =
    featuredEvent && totalEmployees > 0
      ? Math.round((joinedCount / totalEmployees) * 100)
      : 0;
  const daysToDelivery = featuredEvent ? getDaysRemaining(featuredEvent.eventDate) : null;
  const pendingInvitesCount = recentInvitations.filter((i) => i.status === "PENDING").length;

  const chartData = events
    .slice(0, 6)
    .reverse()
    .map((e) => ({
      name: e.title.length > 14 ? `${e.title.slice(0, 14)}…` : e.title,
      katilan: e._count.participants,
      tercih: e._count.wishlists,
    }));

  const kpis = [
    {
      label: "Toplam Çalışan",
      value: totalEmployees,
      sub: `${pendingInvitesCount} bekleyen davet`,
      icon: Users,
      iconBg: "bg-primary/10 text-primary",
    },
    {
      label: "Aktif Etkinlik",
      value: activeEvents.length,
      sub: `Toplam ${events.length} etkinlik`,
      icon: Gift,
      iconBg: "bg-accent/10 text-accent",
    },
    {
      label: "Katılımcı Sayısı",
      value: joinedCount,
      sub: featuredEvent
        ? `${notJoinedCount} kişi henüz katılmadı`
        : "Aktif etkinlik bekleniyor",
      icon: CheckCircle2,
      iconBg: "bg-success-soft text-success",
    },
    {
      label: "Tamamlanan Çekilişler",
      value: completedDraws,
      sub:
        daysToDelivery !== null
          ? daysToDelivery > 0
            ? `Teslime ${daysToDelivery} gün kaldı`
            : "Teslim günü geldi"
          : "İlk çekilişi başlatın",
      icon: Sparkles,
      iconBg: "bg-gold-soft text-gold-dark",
    },
  ];

  const ACTION_LABELS: Record<string, string> = {
    COMPANY_CREATED: "Şirket oluşturuldu",
    INVITATION_CREATED: "Yeni çalışan davet edildi",
    INVITATION_ACCEPTED: "Davet kabul edildi",
    EVENT_CREATED: "Yeni etkinlik oluşturuldu",
    EVENT_JOINED: "Etkinliğe katılım sağlandı",
    EVENT_DRAW_COMPLETED: "Gizli çekiliş tamamlandı",
    WISHLIST_SAVED: "Hediye tercihleri güncellendi",
    ENVELOPE_OPENED: "Bir çalışan gizemli zarfını açtı",
  };

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle="Genel Bakış"
      breadcrumbs={[{ label: company.name }, { label: "Genel Bakış" }]}
    >
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
              Yönetici Paneli
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
              {company.name}
            </h1>
            <p className="text-sm text-muted">
              Ekip katılımını, hediye tercihlerini ve çekiliş süreçlerini tek ekrandan yönetin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/davetler"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
            >
              <UserPlus className="h-4 w-4 text-primary" />
              Çalışan Davet Et
            </Link>
            <Link
              href="/etkinlikler/yeni"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Yeni Etkinlik
            </Link>
          </div>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.label} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted">{kpi.label}</p>
                    <p className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${kpi.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted border-t border-border/70 pt-2.5">
                  {kpi.sub}
                </p>
              </Card>
            );
          })}
        </div>

        {/* Middle Section: Active Event Spotlight + Recharts Analytics */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Active Event Spotlight */}
          <Card className="lg:col-span-5 flex flex-col justify-between overflow-hidden">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Aktif Etkinlik Özeti</CardTitle>
                {featuredEvent && (
                  <Badge
                    variant={
                      featuredEvent.status === EventStatus.DRAWN
                        ? "burgundy"
                        : featuredEvent.status === EventStatus.COMPLETED
                          ? "success"
                          : "gold"
                    }
                  >
                    {featuredEvent.status === EventStatus.DRAWN
                      ? "Çekiliş Tamamlandı"
                      : featuredEvent.status === EventStatus.COMPLETED
                        ? "Sonlandı"
                        : "Katılıma Açık"}
                  </Badge>
                )}
              </div>
              <CardDescription>
                En güncel hediyeleşme etkinliğinizin canlı durumu
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {featuredEvent ? (
                <>
                  <div className="rounded-xl bg-background p-4 border border-border space-y-2">
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-primary-deep">
                      {featuredEvent.title}
                    </h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5 text-primary" />
                        Teslim: {formatDateTR(featuredEvent.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-gold-dark" />
                        Bütçe:{" "}
                        {formatBudgetTR(
                          featuredEvent.minBudget,
                          featuredEvent.maxBudget,
                          featuredEvent.currency
                        )}
                      </span>
                    </div>
                  </div>

                  <ProgressBar
                    value={participationPercent}
                    label={`Katılım İlerlemesi (${joinedCount} / ${totalEmployees} çalışan)`}
                    showPercent
                    tone="primary"
                  />

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-muted">
                      Tercih giren: <strong className="text-foreground">{featuredEvent._count.wishlists}</strong> kişi
                    </span>
                    <Link
                      href={`/etkinlikler/${featuredEvent.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
                    >
                      Etkinliği Yönet
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </>
              ) : (
                <EmptyState
                  icon={<Gift className="h-5 w-5" />}
                  title="Henüz etkinlik yok"
                  description="İlk hediyeleşme etkinliğinizi oluşturarak ekibinizi dahil edin."
                  action={
                    <Link
                      href="/etkinlikler/yeni"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Etkinlik Oluştur
                    </Link>
                  }
                  className="py-6"
                />
              )}
            </CardContent>
          </Card>

          {/* Recharts Participation Graph */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Katılım ve Tercih İstatistikleri</CardTitle>
                  <CardDescription>
                    Etkinlik bazlı katılan çalışan ve hediye tercihi doldurma sayıları
                  </CardDescription>
                </div>
                <div className="hidden sm:flex items-center gap-3 text-[11px] font-medium text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-primary" />
                    Katılan
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-gold" />
                    Tercih Giren
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <AdminAnalyticsChart data={chartData} />
            </CardContent>
          </Card>
        </div>

        {/* Events Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">Şirket Etkinlikleri</h2>
            <Link
              href="/etkinlikler/yeni"
              className="text-xs font-semibold text-primary hover:underline"
            >
              + Yeni Etkinlik Oluştur
            </Link>
          </div>

          {events.length === 0 ? (
            <EmptyState
              icon={<Gift className="h-6 w-6" />}
              title="Henüz bir hediyeleşme etkinliği oluşturulmadı"
              description="İlk etkinliğinizi oluşturun, bütçe aralığını belirleyin ve çalışanlarınıza otomatik bildirim gönderin."
              action={
                <Link
                  href="/etkinlikler/yeni"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep"
                >
                  <Plus className="h-4 w-4" />
                  İlk Etkinliği Oluştur
                </Link>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {events.map((ev) => (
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
                  totalMembers={totalEmployees}
                  actionLabel="Yönet"
                />
              ))}
            </div>
          )}
        </div>

        {/* Bottom Section: Recent Invitations & Recent Activity */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" />
                  Son Davetler
                </CardTitle>
                <Link href="/davetler" className="text-xs font-semibold text-primary hover:underline">
                  Tümünü Yönet
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentInvitations.length === 0 ? (
                <p className="text-xs text-muted py-4">Henüz gönderilmiş davet yok.</p>
              ) : (
                <div className="divide-y divide-border">
                  {recentInvitations.map((inv) => (
                    <div
                      key={inv.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="font-medium text-foreground truncate">{inv.email}</span>
                      <Badge
                        variant={
                          inv.status === "ACCEPTED"
                            ? "success"
                            : inv.status === "PENDING"
                              ? "warning"
                              : "default"
                        }
                      >
                        {inv.status === "ACCEPTED"
                          ? "Kabul Edildi"
                          : inv.status === "PENDING"
                            ? "Bekliyor"
                            : inv.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-gold-dark" />
                Son Aktiviteler
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentLogs.length === 0 ? (
                <p className="text-xs text-muted py-4">Henüz aktivite kaydı yok.</p>
              ) : (
                <div className="divide-y divide-border">
                  {recentLogs.map((log) => (
                    <div
                      key={log.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {ACTION_LABELS[log.action] ?? log.action}
                        </p>
                        {log.actor?.name && (
                          <p className="text-[11px] text-muted">{log.actor.name}</p>
                        )}
                      </div>
                      <span className="text-[11px] text-muted whitespace-nowrap">
                        {formatDateTimeTR(log.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
