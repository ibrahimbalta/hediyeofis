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
import { getServerI18n } from "@/lib/i18n/server";
import { formatBudgetTR, formatDateTR, formatDateTimeTR, getDaysRemaining } from "@/lib/format";

export default async function AdminDashboardPage() {
  const [{ user, company, unreadNotifications }, { locale, t }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);
  const m = t.managerDashboard;
  const ui =
    locale === "tr"
      ? {
          spotlightDesc: "En güncel hediyeleşme etkinliğinizin canlı durumu",
          statusDrawn: "Çekiliş Tamamlandı",
          statusCompleted: "Sonlandı",
          statusOpen: "Katılıma Açık",
          delivery: "Teslim",
          budget: "Bütçe",
          progressLabel: (j: number, tot: number) => `Katılım İlerlemesi (${j} / ${tot} çalışan)`,
          wishlistsFilled: "Tercih giren",
          peopleUnit: "kişi",
          noEventsYet: "Henüz etkinlik yok",
          noEventsShort: "İlk hediyeleşme etkinliğinizi oluşturarak ekibinizi dahil edin.",
          createEvent: "Etkinlik Oluştur",
          joinedLegend: "Katılan",
          wishlistLegend: "Tercih Giren",
          companyEvents: "Şirket Etkinlikleri",
          createNewLink: "+ Yeni Etkinlik Oluştur",
          manageAction: "Yönet",
          manageAll: "Tümünü Yönet",
          noInvites: "Henüz gönderilmiş davet yok.",
          accepted: "Kabul Edildi",
          pending: "Bekliyor",
          noLogs: "Henüz aktivite kaydı yok.",
          actions: {
            COMPANY_CREATED: "Şirket oluşturuldu",
            INVITATION_CREATED: "Yeni çalışan davet edildi",
            INVITATION_ACCEPTED: "Davet kabul edildi",
            EVENT_CREATED: "Yeni etkinlik oluşturuldu",
            EVENT_JOINED: "Etkinliğe katılım sağlandı",
            EVENT_DRAW_COMPLETED: "Gizli çekiliş tamamlandı",
            WISHLIST_SAVED: "Hediye tercihleri güncellendi",
            ENVELOPE_OPENED: "Bir çalışan gizemli zarfını açtı",
          } as Record<string, string>,
        }
      : locale === "de"
        ? {
            spotlightDesc: "Live-Status Ihres aktuellsten Geschenke-Events",
            statusDrawn: "Auslosung fertig",
            statusCompleted: "Beendet",
            statusOpen: "Offen",
            delivery: "Termin",
            budget: "Budget",
            progressLabel: (j: number, tot: number) => `Teilnahme (${j} / ${tot} Mitarbeitende)`,
            wishlistsFilled: "Wunschlisten",
            peopleUnit: "Pers.",
            noEventsYet: "Noch keine Events",
            noEventsShort: "Erstellen Sie Ihr erstes Event und laden Sie Ihr Team ein.",
            createEvent: "Event erstellen",
            joinedLegend: "Teilnehmend",
            wishlistLegend: "Wunschliste",
            companyEvents: "Firmen-Events",
            createNewLink: "+ Neues Event",
            manageAction: "Verwalten",
            manageAll: "Alle verwalten",
            noInvites: "Noch keine Einladungen gesendet.",
            accepted: "Angenommen",
            pending: "Ausstehend",
            noLogs: "Noch keine Aktivitäten.",
            actions: {
              COMPANY_CREATED: "Unternehmen erstellt",
              INVITATION_CREATED: "Mitarbeitende eingeladen",
              INVITATION_ACCEPTED: "Einladung angenommen",
              EVENT_CREATED: "Neues Event erstellt",
              EVENT_JOINED: "Event beigetreten",
              EVENT_DRAW_COMPLETED: "Geheime Auslosung abgeschlossen",
              WISHLIST_SAVED: "Wunschliste aktualisiert",
              ENVELOPE_OPENED: "Geheimer Umschlag geöffnet",
            } as Record<string, string>,
          }
        : {
            spotlightDesc: "Live status of your latest gift exchange event",
            statusDrawn: "Draw Completed",
            statusCompleted: "Completed",
            statusOpen: "Open to Join",
            delivery: "Gift Day",
            budget: "Budget",
            progressLabel: (j: number, tot: number) => `Participation (${j} / ${tot} employees)`,
            wishlistsFilled: "Wishlists submitted",
            peopleUnit: "people",
            noEventsYet: "No events yet",
            noEventsShort: "Create your first gift exchange event and invite your team.",
            createEvent: "Create Event",
            joinedLegend: "Joined",
            wishlistLegend: "Wishlists",
            companyEvents: "Company Events",
            createNewLink: "+ New Event",
            manageAction: "Manage",
            manageAll: "Manage All",
            noInvites: "No invitations sent yet.",
            accepted: "Accepted",
            pending: "Pending",
            noLogs: "No activity recorded yet.",
            actions: {
              COMPANY_CREATED: "Company created",
              INVITATION_CREATED: "Employee invited",
              INVITATION_ACCEPTED: "Invitation accepted",
              EVENT_CREATED: "New event created",
              EVENT_JOINED: "Joined event",
              EVENT_DRAW_COMPLETED: "Secret draw completed",
              WISHLIST_SAVED: "Gift preferences updated",
              ENVELOPE_OPENED: "Mystery envelope opened",
            } as Record<string, string>,
          };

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
      label: m.kpiEmployees,
      value: totalEmployees,
      sub: `${pendingInvitesCount} ${m.kpiPendingInvites}`,
      icon: Users,
      iconBg: "bg-primary/10 text-primary",
    },
    {
      label: m.kpiActiveEvents,
      value: activeEvents.length,
      sub: `${events.length} ${m.kpiTotalEvents}`,
      icon: Gift,
      iconBg: "bg-accent/10 text-accent",
    },
    {
      label: m.kpiParticipants,
      value: joinedCount,
      sub: featuredEvent
        ? `${notJoinedCount} ${m.kpiNotJoined}`
        : m.kpiAwaitingEvent,
      icon: CheckCircle2,
      iconBg: "bg-success-soft text-success",
    },
    {
      label: m.kpiCompletedDraws,
      value: completedDraws,
      sub:
        daysToDelivery !== null
          ? daysToDelivery > 0
            ? `${daysToDelivery} ${m.kpiDaysLeft}`
            : m.kpiNoDate
          : m.kpiNoDate,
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
      pageTitle={m.title}
      breadcrumbs={[{ label: company.name }, { label: m.title }]}
    >
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
              {m.title}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
              {company.name}
            </h1>
            <p className="text-sm text-muted">{m.subtitle}</p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch gap-2.5 w-full sm:w-auto">
            <Link
              href="/davetler"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors text-center"
            >
              <UserPlus className="h-4 w-4 text-primary shrink-0" />
              <span className="truncate">{m.inviteTeam}</span>
            </Link>
            <Link
              href="/etkinlikler/yeni"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-primary-deep transition-colors shadow-sm text-center"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="truncate">{m.newEvent}</span>
            </Link>
          </div>
        </div>

        {/* 4 KPI Stat Cards (2x2 symmetrical tiles on mobile, 4-col on desktop) */}
        <div className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4 items-stretch">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.label} className="p-3.5 sm:p-5 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] sm:text-xs font-medium text-muted leading-tight line-clamp-2">
                      {kpi.label}
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl ${kpi.iconBg}`}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                </div>
                <p className="mt-2.5 sm:mt-3 text-[11px] sm:text-xs text-muted border-t border-border/70 pt-2 truncate">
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
                <CardTitle>{m.featuredEvent}</CardTitle>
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
                      ? ui.statusDrawn
                      : featuredEvent.status === EventStatus.COMPLETED
                        ? ui.statusCompleted
                        : ui.statusOpen}
                  </Badge>
                )}
              </div>
              <CardDescription>{ui.spotlightDesc}</CardDescription>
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
                        {ui.delivery}: {formatDateTR(featuredEvent.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-gold-dark" />
                        {ui.budget}:{" "}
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
                    label={ui.progressLabel(joinedCount, totalEmployees)}
                    showPercent
                    tone="primary"
                  />

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-muted">
                      {ui.wishlistsFilled}:{" "}
                      <strong className="text-foreground">
                        {featuredEvent._count.wishlists}
                      </strong>{" "}
                      {ui.peopleUnit}
                    </span>
                    <Link
                      href={`/etkinlikler/${featuredEvent.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-deep transition-colors"
                    >
                      {m.manageEvent}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </>
              ) : (
                <EmptyState
                  icon={<Gift className="h-5 w-5" />}
                  title={ui.noEventsYet}
                  description={ui.noEventsShort}
                  action={
                    <Link
                      href="/etkinlikler/yeni"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {ui.createEvent}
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
                  <CardTitle>{m.analyticsTitle}</CardTitle>
                  <CardDescription>{m.analyticsDesc}</CardDescription>
                </div>
                <div className="hidden sm:flex items-center gap-3 text-[11px] font-medium text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-primary" />
                    {ui.joinedLegend}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-gold" />
                    {ui.wishlistLegend}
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
            <h2 className="text-lg font-bold text-foreground">{ui.companyEvents}</h2>
            <Link
              href="/etkinlikler/yeni"
              className="text-xs font-semibold text-primary hover:underline"
            >
              {ui.createNewLink}
            </Link>
          </div>

          {events.length === 0 ? (
            <EmptyState
              icon={<Gift className="h-6 w-6" />}
              title={m.emptyEventsTitle}
              description={m.emptyEventsDesc}
              action={
                <Link
                  href="/etkinlikler/yeni"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep"
                >
                  <Plus className="h-4 w-4" />
                  {m.emptyEventsCta}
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
                  actionLabel={ui.manageAction}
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
                  {m.recentInvites}
                </CardTitle>
                <Link href="/davetler" className="text-xs font-semibold text-primary hover:underline">
                  {ui.manageAll}
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentInvitations.length === 0 ? (
                <p className="text-xs text-muted py-4">{ui.noInvites}</p>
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
                          ? ui.accepted
                          : inv.status === "PENDING"
                            ? ui.pending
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
                {m.recentActivity}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentLogs.length === 0 ? (
                <p className="text-xs text-muted py-4">{ui.noLogs}</p>
              ) : (
                <div className="divide-y divide-border">
                  {recentLogs.map((log) => (
                    <div
                      key={log.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {ui.actions[log.action] ?? ACTION_LABELS[log.action] ?? log.action}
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
