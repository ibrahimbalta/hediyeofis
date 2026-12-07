import { ParticipantStatus } from "@prisma/client";
import { History } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EventCard } from "@/components/events/EventCard";
import { EmptyState } from "@/components/ui/states";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { getServerI18n } from "@/lib/i18n/server";

export default async function EventHistoryPage() {
  const [{ user, company, unreadNotifications }, { locale, t }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);

  if (!company) return null;

  const ui =
    locale === "tr"
      ? {
          eyebrow: "Arşiv",
          title: "Etkinlik Geçmişim",
          subtitle: "Şirketinizde düzenlenen tüm aktif ve tamamlanmış hediyeleşme etkinlikleri.",
          emptyTitle: "Henüz etkinlik kaydı bulunmuyor",
          emptyDesc: "Şirketinizde oluşturulan tüm hediyeleşme etkinlikleri burada listelenecektir.",
          viewResult: "Sonucu Gör",
          openEnvelope: "Zarfı Aç",
          details: "Detaylar",
        }
      : locale === "de"
        ? {
            eyebrow: "Archiv",
            title: "Mein Event-Verlauf",
            subtitle: "Alle aktiven und abgeschlossenen Geschenke-Events in Ihrem Unternehmen.",
            emptyTitle: "Noch keine Events vorhanden",
            emptyDesc: "Alle in Ihrem Unternehmen erstellten Events werden hier angezeigt.",
            viewResult: "Ergebnis ansehen",
            openEnvelope: "Umschlag öffnen",
            details: "Details",
          }
        : {
            eyebrow: "Archive",
            title: "My Event History",
            subtitle: "All active and completed gift exchange events hosted in your company.",
            emptyTitle: "No event records yet",
            emptyDesc: "All gift exchange events created in your company will appear here.",
            viewResult: "View Match",
            openEnvelope: "Open Envelope",
            details: "Details",
          };

  const [events, totalMembers] = await Promise.all([
    prisma.event.findMany({
      where: { companyId: company.id },
      include: {
        _count: {
          select: {
            participants: { where: { status: ParticipantStatus.JOINED } },
          },
        },
        assignments: {
          where: { giverId: user.id },
          select: { revealedAt: true },
        },
      },
      orderBy: { eventDate: "desc" },
    }),
    prisma.membership.count({
      where: { companyId: company.id, isActive: true },
    }),
  ]);

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle={t.nav.eventHistory}
      breadcrumbs={[{ label: company.name }, { label: t.nav.eventHistory }]}
    >
      <div className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
            {ui.eyebrow}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
            {ui.title}
          </h1>
          <p className="text-sm text-muted mt-0.5">{ui.subtitle}</p>
        </div>

        {events.length === 0 ? (
          <EmptyState
            icon={<History className="h-6 w-6" />}
            title={ui.emptyTitle}
            description={ui.emptyDesc}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {events.map((ev) => {
              const myAssign = ev.assignments[0];
              return (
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
                  totalMembers={totalMembers}
                  actionLabel={
                    myAssign
                      ? myAssign.revealedAt
                        ? ui.viewResult
                        : ui.openEnvelope
                      : ui.details
                  }
                  actionHref={
                    myAssign
                      ? myAssign.revealedAt
                        ? `/etkinlikler/${ev.id}/sonuc`
                        : `/etkinlikler/${ev.id}/zarf`
                      : `/etkinlikler/${ev.id}`
                  }
                />
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
