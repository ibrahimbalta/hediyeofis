import Link from "next/link";
import { redirect } from "next/navigation";
import { EventStatus, ParticipantStatus } from "@prisma/client";
import { ArrowLeft, CheckCircle2, Clock, Heart, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CountdownBadge } from "@/components/ui/CountdownBadge";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { getServerI18n } from "@/lib/i18n/server";

export default async function DrawWaitingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ user, company, unreadNotifications }, { locale }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);

  if (!company) return null;

  const event = await prisma.event.findFirst({
    where: { id, companyId: company.id },
    include: {
      participants: { where: { userId: user.id } },
      wishlists: { where: { userId: user.id } },
      _count: {
        select: {
          participants: { where: { status: ParticipantStatus.JOINED } },
        },
      },
    },
  });

  if (!event) {
    redirect("/panel");
  }

  if (event.status === EventStatus.DRAWN || event.status === EventStatus.COMPLETED) {
    redirect(`/etkinlikler/${event.id}/zarf`);
  }

  const joined = event.participants[0]?.status === ParticipantStatus.JOINED;
  const hasWishlist = event.wishlists.length > 0;
  const dateLocale = locale === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";
  const formattedDrawDate = new Intl.DateTimeFormat(dateLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(event.drawDate);

  const c =
    locale === "tr"
      ? {
          back: "Etkinliğe Dön",
          countdown: "Çekilişe Kalan",
          subtitle:
            "Çekiliş henüz başlatılmadı. Şirket yöneticiniz çekilişi tamamladığında gizemli zarfınız anında açılmaya hazır olacak!",
          checklist: "Çekiliş Öncesi Hazırlık Listesi",
          participation: "Etkinliğe Katılım",
          done: "Tamamlandı",
          pending: "Bekliyor",
          wishlist: "Hediye Tercihleri",
          edit: "Düzenle",
          fillNow: "Hemen Doldur →",
          joinedNow: "Şu an katılan çalışan:",
          people: "kişi",
          plannedDraw: "Planlanan çekiliş tarihi:",
          footerNote: "Çekiliş yapıldığında e-posta ve uygulama içi bildirim alacaksınız.",
        }
      : locale === "de"
        ? {
            back: "Zurück zum Event",
            countdown: "Bis zur Auslosung",
            subtitle:
              "Die Auslosung wurde noch nicht gestartet. Sobald Ihr Admin lost, steht Ihr geheimer Umschlag sofort bereit!",
            checklist: "Vorbereitungsliste vor der Auslosung",
            participation: "Event-Teilnahme",
            done: "Abgeschlossen",
            pending: "Ausstehend",
            wishlist: "Geschenkwünsche",
            edit: "Bearbeiten",
            fillNow: "Jetzt ausfüllen →",
            joinedNow: "Aktuell angemeldete Mitarbeitende:",
            people: "Personen",
            plannedDraw: "Geplantes Auslosungsdatum:",
            footerNote: "Sobald gelost wurde, erhalten Sie eine E-Mail- und App-Benachrichtigung.",
          }
        : {
            back: "Back to Event",
            countdown: "Time Until Draw",
            subtitle:
              "The draw hasn't started yet. As soon as your company admin runs the draw, your mystery envelope will be ready to open!",
            checklist: "Pre-Draw Checklist",
            participation: "Event Participation",
            done: "Completed",
            pending: "Pending",
            wishlist: "Gift Preferences",
            edit: "Edit",
            fillNow: "Fill Now →",
            joinedNow: "Currently joined employees:",
            people: "people",
            plannedDraw: "Scheduled draw date:",
            footerNote: "You'll receive an email and in-app notification once the draw is complete.",
          };

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
    >
      <div className="max-w-xl mx-auto space-y-6">
        <Link
          href={`/etkinlikler/${event.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-bordo hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {c.back}
        </Link>

        <div className="gold-ring rounded-3xl bg-white p-8 text-center space-y-6 border border-altin/40">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-bordo/10 text-bordo">
            <Clock className="h-10 w-10" />
          </div>

          <div className="space-y-2">
            <CountdownBadge targetDate={event.drawDate.toISOString()} label={c.countdown} />
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-bordo-dark">
              {event.title}
            </h1>
            <p className="text-sm text-bordo-dark/75 leading-relaxed">{c.subtitle}</p>
          </div>

          <div className="rounded-2xl bg-krem p-5 border border-krem-border text-left space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-altin-dark">
              {c.checklist}
            </p>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-bordo-dark">
                <CheckCircle2
                  className={`h-4 w-4 ${joined ? "text-emerald-600" : "text-bordo/30"}`}
                />
                {c.participation}
              </span>
              <span className="text-xs font-semibold text-bordo-dark/70">
                {joined ? c.done : c.pending}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-bordo-dark">
                <Heart
                  className={`h-4 w-4 ${hasWishlist ? "text-kirmizi" : "text-bordo/30"}`}
                />
                {c.wishlist}
              </span>
              <Link
                href={`/etkinlikler/${event.id}/tercihler`}
                className="text-xs font-semibold text-kirmizi hover:underline"
              >
                {hasWishlist ? c.edit : c.fillNow}
              </Link>
            </div>
            <div className="flex items-center justify-between text-xs text-bordo-dark/65 pt-2 border-t border-krem-border">
              <span>{c.joinedNow}</span>
              <strong>
                {event._count.participants} {c.people}
              </strong>
            </div>
            <div className="flex items-center justify-between text-xs text-bordo-dark/65">
              <span>{c.plannedDraw}</span>
              <strong>{formattedDrawDate}</strong>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs text-bordo-dark/60">
            <Sparkles className="h-3.5 w-3.5 text-altin-dark" />
            {c.footerNote}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
