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
  MessageSquareHeart,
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
  const [{ user, company, unreadNotifications }, { locale, t }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);
  const e = t.employeeDashboard;
  const ui =
    locale === "tr"
      ? {
          budget: "Hediye Bütçesi",
          giftDay: "Hediye Teslim Günü",
          myParticipation: "Katılım Durumum",
          joined: "Etkinliğe Katıldın",
          declined: "Katılım İptal Edildi",
          pending: "Katılım Bekleniyor",
          colleaguesJoined: (n: number) => `Toplam ${n} çalışma arkadaşın katılıyor.`,
          eventDetail: "Etkinlik Detayı",
          myWishlist: "Hediye Tercihlerim",
          wishlistSaved: "Tercihlerin Kayıtlı",
          wishlistEmpty: "Henüz Doldurulmadı",
          wishlistHint: "Yalnızca sana hediye alacak çalışma arkadaşına görünür.",
          editWishlist: "Tercihlerimi Güncelle",
          addWishlist: "Tercihlerimi Ekle",
          envelopeBadge: "Gizemli Zarf",
          matchWaiting: "Gizli eşleşmen seni bekliyor!",
          surpriseReady: "Senin için küçük bir sürprizimiz var!",
          countdownTitle: "Çekiliş için geri sayım başladı",
          matchWaitingDesc: "Hediye alacağın arkadaşının tercihlerini, notlarını ve teslim durumunu istediğin zaman görüntüleyebilirsin.",
          surpriseReadyDesc: "Gizli çekiliş tamamlandı! Altın mühürlü zarfını aç ve bu yıl kime hediye alacağını keşfet.",
          countdownDesc: "Şirket yöneticin çekilişi başlattığında gizemli zarfın tam burada açılmaya hazır olacak.",
          replayEnvelope: "Zarf Animasyonunu Tekrar İzle",
          waitingRoom: "Çekiliş Bekleme Ekranı",
          welcomeEyebrow: (name: string) => `HOŞ GELDİN, ${name.toLocaleUpperCase("tr-TR")}`,
          activePill: "Aktif",
          daysLeft: (d: number) => (d <= 0 ? "Bugün" : `${d} gün`),
          wishlistShort: "Tercihlerim",
          savedShort: "Kayıtlı ✓",
          emptyShort: "Eklenmedi",
          editShort: "Düzenle",
          addShort: "Ekle",
          quickAccess: "Hızlı Erişim",
          boardTile: "Tebrik Panosu",
          calendarTile: "Kutlama Takvimi",
          historyTile: "Etkinlik Geçmişi",
          quickDrawTile: "Hızlı Çekiliş",
        }
      : locale === "de"
        ? {
            budget: "Geschenk-Budget",
            giftDay: "Geschenketag",
            myParticipation: "Meine Teilnahme",
            joined: "Du nimmst teil",
            declined: "Abgelehnt",
            pending: "Antwort ausstehend",
            colleaguesJoined: (n: number) => `Insgesamt ${n} Kolleg:innen nehmen teil.`,
            eventDetail: "Event-Details",
            myWishlist: "Meine Wunschliste",
            wishlistSaved: "Wünsche gespeichert",
            wishlistEmpty: "Noch nicht ausgefüllt",
            wishlistHint: "Nur für deinen geheimen Wichtel sichtbar.",
            editWishlist: "Wünsche bearbeiten",
            addWishlist: "Wünsche eintragen",
            envelopeBadge: "Geheimer Umschlag",
            matchWaiting: "Dein geheimes Match wartet!",
            surpriseReady: "Eine kleine Überraschung für dich!",
            countdownTitle: "Der Countdown zur Auslosung läuft",
            matchWaitingDesc: "Sieh dir jederzeit die Wünsche, Notizen und den Lieferstatus deines Matches an.",
            surpriseReadyDesc: "Die Auslosung ist fertig! Öffne deinen goldversiegelten Umschlag.",
            countdownDesc: "Sobald dein Admin die Auslosung startet, ist dein Umschlag hier bereit.",
            replayEnvelope: "Umschlag-Animation erneut ansehen",
            waitingRoom: "Warteraum öffnen",
            welcomeEyebrow: (name: string) => `WILLKOMMEN, ${name.toUpperCase()}`,
            activePill: "Aktiv",
            daysLeft: (d: number) => (d <= 0 ? "Heute" : `${d} Tage`),
            wishlistShort: "Wunschliste",
            savedShort: "Gespeichert ✓",
            emptyShort: "Offen",
            editShort: "Bearbeiten",
            addShort: "Hinzufügen",
            quickAccess: "Schnellzugriff",
            boardTile: "Grußwand",
            calendarTile: "Feierkalender",
            historyTile: "Verlauf",
            quickDrawTile: "Schnell-Los",
          }
        : {
            budget: "Gift Budget",
            giftDay: "Gift Exchange Day",
            myParticipation: "My Participation",
            joined: "You're In!",
            declined: "Declined",
            pending: "Response Pending",
            colleaguesJoined: (n: number) => `${n} colleagues have joined so far.`,
            eventDetail: "Event Details",
            myWishlist: "My Gift Preferences",
            wishlistSaved: "Preferences Saved",
            wishlistEmpty: "Not Filled Yet",
            wishlistHint: "Visible only to the colleague gifting to you.",
            editWishlist: "Update Preferences",
            addWishlist: "Add Preferences",
            envelopeBadge: "Mystery Envelope",
            matchWaiting: "Your secret match is ready!",
            surpriseReady: "We have a little surprise for you!",
            countdownTitle: "Countdown to the draw has begun",
            matchWaitingDesc: "View your match's wishlist, notes, and delivery status anytime.",
            surpriseReadyDesc: "The secret draw is complete! Open your gold-sealed envelope to see who you got.",
            countdownDesc: "Once your company admin starts the draw, your mystery envelope will be ready right here.",
            replayEnvelope: "Replay Envelope Animation",
            waitingRoom: "Open Waiting Room",
            welcomeEyebrow: (name: string) => `WELCOME, ${name.toUpperCase()}`,
            activePill: "Active",
            daysLeft: (d: number) => (d <= 0 ? "Today" : `${d}d`),
            wishlistShort: "Preferences",
            savedShort: "Saved ✓",
            emptyShort: "Not set",
            editShort: "Edit",
            addShort: "Add",
            quickAccess: "Quick Access",
            boardTile: "Kudoboard",
            calendarTile: "Celebrations",
            historyTile: "Past Events",
            quickDrawTile: "Quick Draw",
          };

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
  const firstName = user.name.split(" ")[0] || user.name;
  const targetCountdownDate = activeEvent
    ? activeEvent.status === EventStatus.DRAWN
      ? activeEvent.eventDate
      : activeEvent.drawDate
    : null;
  const daysRemaining = targetCountdownDate
    ? Math.max(
        0,
        Math.ceil((targetCountdownDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      )
    : null;

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle={e.title}
      breadcrumbs={[{ label: company.name }, { label: e.title }]}
    >
      <div className="space-y-4 lg:space-y-6">
        {/* Mobile Compact Editorial Greeting (matches native app hierarchy) */}
        <div className="lg:hidden space-y-1 pt-0.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            {ui.welcomeEyebrow(firstName)}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-[family-name:var(--font-display)] text-[22px] font-bold text-primary-deep leading-tight">
              {activeEvent ? activeEvent.title : `${e.greetingPrefix} ${firstName}`}
            </h1>
            {activeEvent && (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {ui.activePill}
                </span>
                {daysRemaining !== null && (
                  <span className="inline-flex items-center rounded-full bg-gold-soft/90 border border-gold/40 px-2.5 py-0.5 text-[11px] font-semibold text-primary-deep tabular-nums">
                    {ui.daysLeft(daysRemaining)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Warm Personal Greeting (preserved) */}
        <div className="hidden lg:flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
              {company.name} · Surprillo
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-primary-deep">
              {e.greetingPrefix} {firstName}, {e.greetingSuffix}
            </h1>
            <p className="text-sm text-muted">{e.subtitle}</p>
          </div>
          <Link
            href="/gecmis"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            <History className="h-4 w-4 text-primary" />
            {e.historyBtn} ({pastEvents.length})
          </Link>
        </div>

        {/* Active Event Experience */}
        {activeEvent ? (
          <div className="grid gap-4 lg:gap-5 lg:grid-cols-12">
            {/* Desktop Left Column: Main Event + Statuses */}
            <div className="hidden lg:block lg:col-span-7 space-y-5">
              <Card className="p-7 space-y-5">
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

                <div className="space-y-1.5">
                  <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-primary-deep leading-snug">
                    {activeEvent.title}
                  </h2>
                  {activeEvent.description && (
                    <p className="text-sm text-muted leading-relaxed">
                      {activeEvent.description}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 items-stretch gap-3 pt-1">
                  <div className="rounded-xl bg-background p-3.5 border border-border min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-muted">
                      <Wallet className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                      <span className="truncate">{ui.budget}</span>
                    </div>
                    <div className="text-sm font-bold text-foreground mt-1 tabular-nums truncate">
                      {formatBudgetTR(
                        activeEvent.minBudget,
                        activeEvent.maxBudget,
                        activeEvent.currency
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl bg-background p-3.5 border border-border min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-muted">
                      <CalendarDays className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate">{ui.giftDay}</span>
                    </div>
                    <div className="text-sm font-bold text-foreground mt-1 truncate">
                      {formatDateTR(activeEvent.eventDate)}
                    </div>
                  </div>
                </div>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2 items-stretch">
                {/* Participation Status */}
                <Card interactive className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          myParticipation === ParticipantStatus.JOINED
                            ? "text-success"
                            : "text-muted"
                        }`}
                      />
                      {ui.myParticipation}
                    </div>
                    <p className="text-base font-bold text-foreground">
                      {myParticipation === ParticipantStatus.JOINED
                        ? ui.joined
                        : myParticipation === ParticipantStatus.DECLINED
                          ? ui.declined
                          : ui.pending}
                    </p>
                    <p className="text-xs text-muted">
                      {ui.colleaguesJoined(activeEvent._count.participants)}
                    </p>
                  </div>
                  <Link
                    href={`/etkinlikler/${activeEvent.id}`}
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
                  >
                    {ui.eventDetail}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </Card>

                {/* Wishlist Card */}
                <Card interactive className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                      <Heart className="h-4 w-4 shrink-0 text-accent" />
                      {ui.myWishlist}
                    </div>
                    <p className="text-base font-bold text-foreground">
                      {hasWishlist ? ui.wishlistSaved : ui.wishlistEmpty}
                    </p>
                    <p className="text-xs text-muted">{ui.wishlistHint}</p>
                  </div>
                  <Link
                    href={`/etkinlikler/${activeEvent.id}/tercihler`}
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-gold/60 bg-gold-soft px-4 text-xs font-semibold text-primary-deep hover:bg-gold/30 transition-colors"
                  >
                    {hasWishlist ? ui.editWishlist : ui.addWishlist}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </Card>
              </div>
            </div>

            {/* Signature Mystery Envelope Hero Card (First above-the-fold on Mobile, Right 5-col on Desktop) */}
            <div className="order-first lg:order-none lg:col-span-5">
              <div className="h-full rounded-[26px] bg-gradient-to-b from-[#7B1738] via-[#65122D] to-[#4A0E22] p-5 sm:p-7 text-white flex flex-col justify-between gap-5 shadow-[0_18px_40px_rgba(84,19,41,0.28)] ring-1 ring-gold/25 relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 h-48 w-48 rounded-full bg-gold/20 blur-3xl"
                />

                <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-gold border border-gold/25 backdrop-blur-xs">
                    <Sparkles className="h-3 w-3" />
                    {ui.envelopeBadge}
                  </span>

                  {/* Crisp Luxury Ivory Envelope with Champagne Gold Wax Seal */}
                  <div className="relative my-1 flex items-center justify-center">
                    <div className="relative h-[88px] w-[144px] rounded-xl bg-gradient-to-b from-[#FFFDF9] to-[#F3E9D8] shadow-[0_12px_28px_rgba(24,5,11,0.42)] border border-white/80 overflow-hidden">
                      {/* Envelope top flap lines */}
                      <svg
                        viewBox="0 0 144 88"
                        className="absolute inset-0 h-full w-full"
                        aria-hidden="true"
                      >
                        <path
                          d="M0 0 L72 48 L144 0"
                          fill="rgba(215,182,109,0.16)"
                          stroke="#DFC99B"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M0 88 L56 44 M144 88 L88 44"
                          stroke="#E8D8B9"
                          strokeWidth="1"
                        />
                      </svg>
                      {/* Raised Gold Wax Seal */}
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F0D693] via-[#D7B66D] to-[#A9843B] shadow-[0_4px_12px_rgba(45,10,22,0.45)] ring-2 ring-[#F8E7BA]/70">
                        <Gift className="h-4 w-4 text-[#4A0E22]" strokeWidth={2.2} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 max-w-[280px]">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-[26px] font-bold leading-snug text-white">
                      {myAssignment
                        ? myAssignment.revealedAt
                          ? ui.matchWaiting
                          : ui.surpriseReady
                        : ui.countdownTitle}
                    </h2>
                    <p className="text-[13px] text-white/75 leading-relaxed">
                      {myAssignment
                        ? myAssignment.revealedAt
                          ? ui.matchWaitingDesc
                          : ui.surpriseReadyDesc
                        : ui.countdownDesc}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 space-y-2 pt-1">
                  {myAssignment ? (
                    <>
                      <Link
                        href={
                          myAssignment.revealedAt
                            ? `/etkinlikler/${activeEvent.id}/sonuc`
                            : `/etkinlikler/${activeEvent.id}/zarf`
                        }
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E2C47C] via-[#D7B66D] to-[#CCA758] px-5 py-3.5 text-sm font-bold text-primary-deep hover:brightness-105 active:scale-[0.99] transition-all shadow-[0_8px_22px_rgba(215,182,109,0.3)]"
                      >
                        {myAssignment.revealedAt ? e.viewResultBtn : e.openEnvelopeBtn}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      {myAssignment.revealedAt && (
                        <Link
                          href={`/etkinlikler/${activeEvent.id}/zarf`}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/18 transition-colors"
                        >
                          <Mail className="h-3.5 w-3.5 text-gold" />
                          {ui.replayEnvelope}
                        </Link>
                      )}
                    </>
                  ) : (
                    <Link
                      href={`/etkinlikler/${activeEvent.id}/bekleme`}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E2C47C] via-[#D7B66D] to-[#CCA758] px-5 py-3.5 text-sm font-bold text-primary-deep hover:brightness-105 active:scale-[0.99] transition-all shadow-[0_8px_22px_rgba(215,182,109,0.28)]"
                    >
                      <Clock className="h-4 w-4" />
                      {ui.waitingRoom}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile 2-Column Compact Bento Status Row */}
            <div className="grid grid-cols-2 gap-3 lg:hidden">
              <Link
                href={`/etkinlikler/${activeEvent.id}/tercihler`}
                className="group rounded-2xl border border-border/90 bg-white p-4 shadow-[0_2px_12px_rgba(48,35,42,0.04)] active:scale-[0.98] transition-all flex flex-col justify-between gap-2.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <Gift className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted">
                    {ui.wishlistShort}
                  </p>
                  <p className="text-[15px] font-bold text-foreground mt-0.5">
                    {hasWishlist ? ui.savedShort : ui.emptyShort}
                  </p>
                  <p className="text-[11px] font-medium text-primary mt-0.5">
                    {hasWishlist ? ui.editShort : ui.addShort}
                  </p>
                </div>
              </Link>

              <Link
                href={`/etkinlikler/${activeEvent.id}`}
                className="group rounded-2xl border border-border/90 bg-white p-4 shadow-[0_2px_12px_rgba(48,35,42,0.04)] active:scale-[0.98] transition-all flex flex-col justify-between gap-2.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-soft text-gold-dark">
                  <Wallet className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted truncate">
                    {ui.budget}
                  </p>
                  <p className="text-[15px] font-bold text-foreground mt-0.5 tabular-nums truncate">
                    {formatBudgetTR(
                      activeEvent.minBudget,
                      activeEvent.maxBudget,
                      activeEvent.currency
                    )}
                  </p>
                  <p className="text-[11px] text-muted mt-0.5 truncate">
                    {formatDateTR(activeEvent.eventDate)}
                  </p>
                </div>
              </Link>
            </div>

            {/* Mobile Horizontal Quick Access 3-Tile Strip */}
            <div className="lg:hidden space-y-2.5 pt-0.5">
              <p className="text-xs font-semibold text-muted px-0.5">
                {ui.quickAccess}
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                <Link
                  href={`/etkinlikler/${activeEvent.id}/topluluk`}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/90 bg-white px-2 py-3.5 text-center shadow-[0_2px_10px_rgba(48,35,42,0.04)] active:scale-95 transition-transform"
                >
                  <MessageSquareHeart className="h-5 w-5 text-primary" />
                  <span className="text-[11px] font-semibold text-foreground leading-tight">
                    {ui.boardTile}
                  </span>
                </Link>

                <Link
                  href={company.isManager ? "/sirket-ayarlari" : "/gecmis"}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/90 bg-white px-2 py-3.5 text-center shadow-[0_2px_10px_rgba(48,35,42,0.04)] active:scale-95 transition-transform"
                >
                  <CalendarDays className="h-5 w-5 text-primary" />
                  <span className="text-[11px] font-semibold text-foreground leading-tight">
                    {company.isManager ? ui.calendarTile : ui.historyTile}
                  </span>
                </Link>

                <Link
                  href="/ucretsiz-cekilis"
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/90 bg-white px-2 py-3.5 text-center shadow-[0_2px_10px_rgba(48,35,42,0.04)] active:scale-95 transition-transform"
                >
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span className="text-[11px] font-semibold text-foreground leading-tight">
                    {ui.quickDrawTile}
                  </span>
                </Link>
              </div>
            </div>

            {/* Mobile Participation Compact Summary Row */}
            <Link
              href={`/etkinlikler/${activeEvent.id}`}
              className="lg:hidden flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-white/80 px-4 py-3 active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-3 min-w-0">
                <CheckCircle2
                  className={`h-5 w-5 shrink-0 ${
                    myParticipation === ParticipantStatus.JOINED
                      ? "text-success"
                      : "text-muted"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground truncate">
                    {myParticipation === ParticipantStatus.JOINED
                      ? ui.joined
                      : myParticipation === ParticipantStatus.DECLINED
                        ? ui.declined
                        : ui.pending}
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    {ui.colleaguesJoined(activeEvent._count.participants)}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted shrink-0" />
            </Link>
          </div>
        ) : (
          <EmptyState
            icon={<Gift className="h-6 w-6" />}
            title={e.emptyTitle}
            description={e.emptyDesc}
          />
        )}

        {/* Other Active Events */}
        {activeEvents.length > 1 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-foreground">{e.otherEventsTitle}</h3>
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
