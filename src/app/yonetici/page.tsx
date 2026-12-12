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
          welcomeEyebrow: (name: string) => `HOŞ GELDİN, ${name.toLocaleUpperCase("tr-TR")}`,
          activeCountPill: (n: number) => `${n} Aktif`,
          myEnvelopeTile: "Zarfım",
          calendarTile: "Kutlamalar",
          inviteShort: "Davet Et",
          quickAccess: "Hızlı Erişim",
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
            welcomeEyebrow: (name: string) => `WILLKOMMEN, ${name.toUpperCase()}`,
            activeCountPill: (n: number) => `${n} Aktiv`,
            myEnvelopeTile: "Mein Umschlag",
            calendarTile: "Feierkalender",
            inviteShort: "Einladen",
            quickAccess: "Schnellzugriff",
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
            welcomeEyebrow: (name: string) => `WELCOME, ${name.toUpperCase()}`,
            activeCountPill: (n: number) => `${n} Active`,
            myEnvelopeTile: "My Envelope",
            calendarTile: "Celebrations",
            inviteShort: "Invite",
            quickAccess: "Quick Access",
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

  const firstName = user.name.split(" ")[0] || user.name;

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle={m.title}
      breadcrumbs={[{ label: company.name }, { label: m.title }]}
    >
      <div className="space-y-4 lg:space-y-6">
        {/* Mobile Compact Editorial Greeting */}
        <div className="lg:hidden space-y-1 pt-0.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            {ui.welcomeEyebrow(firstName)}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-[family-name:var(--font-display)] text-[22px] font-bold text-primary-deep leading-tight">
              {company.name}
            </h1>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {ui.activeCountPill(activeEvents.length)}
              </span>
              {daysToDelivery !== null && daysToDelivery > 0 && (
                <span className="inline-flex items-center rounded-full bg-gold-soft/90 border border-gold/40 px-2.5 py-0.5 text-[11px] font-semibold text-primary-deep tabular-nums">
                  {daysToDelivery} {m.kpiDaysLeft}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Executive Burgundy-Gold Hero Spotlight Card */}
        <div className="lg:hidden">
          <div className="rounded-[26px] bg-gradient-to-b from-[#7B1738] via-[#65122D] to-[#4A0E22] p-5 text-white shadow-[0_18px_40px_rgba(84,19,41,0.26)] ring-1 ring-gold/25 relative overflow-hidden space-y-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gold/18 blur-3xl"
            />
            {featuredEvent ? (
              <>
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gold border border-gold/25">
                    <Sparkles className="h-3 w-3" />
                    {m.featuredEvent}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-white/12 px-2.5 py-0.5 text-[10px] font-semibold text-white/90 border border-white/15">
                    {featuredEvent.status === EventStatus.DRAWN
                      ? ui.statusDrawn
                      : featuredEvent.status === EventStatus.COMPLETED
                        ? ui.statusCompleted
                        : ui.statusOpen}
                  </span>
                </div>

                <div className="relative z-10 space-y-1.5">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug text-white">
                    {featuredEvent.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/75">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-gold" />
                      {formatDateTR(featuredEvent.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gold" />
                      {formatBudgetTR(
                        featuredEvent.minBudget,
                        featuredEvent.maxBudget,
                        featuredEvent.currency
                      )}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 space-y-1.5 rounded-2xl bg-black/15 border border-white/10 p-3">
                  <div className="flex items-center justify-between text-[11px] font-medium text-white/85">
                    <span>{ui.progressLabel(joinedCount, totalEmployees)}</span>
                    <span className="font-bold text-gold tabular-nums">
                      %{participationPercent}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E2C47C] to-[#D7B66D] transition-all"
                      style={{ width: `${Math.min(100, Math.max(4, participationPercent))}%` }}
                    />
                  </div>
                </div>

                <div className="relative z-10 pt-0.5">
                  <Link
                    href={`/etkinlikler/${featuredEvent.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E2C47C] via-[#D7B66D] to-[#CCA758] px-5 py-3 text-sm font-bold text-primary-deep hover:brightness-105 active:scale-[0.99] transition-all shadow-[0_8px_22px_rgba(215,182,109,0.28)]"
                  >
                    {m.manageEvent}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </>
            ) : (
              <div className="relative z-10 space-y-3 text-center py-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 border border-gold/30">
                  <Gift className="h-6 w-6 text-gold" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
                    {ui.noEventsYet}
                  </h2>
                  <p className="text-xs text-white/75">{ui.noEventsShort}</p>
                </div>
                <Link
                  href="/etkinlikler/yeni"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E2C47C] via-[#D7B66D] to-[#CCA758] px-5 py-3 text-sm font-bold text-primary-deep shadow-md"
                >
                  <Plus className="h-4 w-4" />
                  {ui.createEvent}
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Quick Access 3-Tile Strip */}
        <div className="lg:hidden space-y-2">
          <p className="text-xs font-semibold text-muted px-0.5">
            {ui.quickAccess}
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            <Link
              href="/davetler"
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/90 bg-white px-2 py-3 text-center shadow-[0_2px_10px_rgba(48,35,42,0.04)] active:scale-95 transition-transform"
            >
              <UserPlus className="h-5 w-5 text-primary" />
              <span className="text-[11px] font-semibold text-foreground leading-tight">
                {ui.inviteShort}
              </span>
            </Link>
            <Link
              href="/panel"
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/90 bg-white px-2 py-3 text-center shadow-[0_2px_10px_rgba(48,35,42,0.04)] active:scale-95 transition-transform"
            >
              <Mail className="h-5 w-5 text-primary" />
              <span className="text-[11px] font-semibold text-foreground leading-tight">
                {ui.myEnvelopeTile}
              </span>
            </Link>
            <Link
              href="/sirket-ayarlari"
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/90 bg-white px-2 py-3 text-center shadow-[0_2px_10px_rgba(48,35,42,0.04)] active:scale-95 transition-transform"
            >
              <CalendarDays className="h-5 w-5 text-primary" />
              <span className="text-[11px] font-semibold text-foreground leading-tight">
                {ui.calendarTile}
              </span>
            </Link>
          </div>
        </div>

        {/* Desktop Page Header (preserved) */}
        <div className="hidden lg:flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
              {m.title}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-primary-deep">
              {company.name}
            </h1>
            <p className="text-sm text-muted">{m.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-stretch gap-2.5">
            <Link
              href="/davetler"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors text-center"
            >
              <UserPlus className="h-4 w-4 text-primary shrink-0" />
              <span className="truncate">{m.inviteTeam}</span>
            </Link>
            <Link
              href="/etkinlikler/yeni"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-deep transition-colors shadow-sm text-center"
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
          {/* Active Event Spotlight (Desktop — mobile uses the Burgundy-Gold Hero above) */}
          <Card className="hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden">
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
