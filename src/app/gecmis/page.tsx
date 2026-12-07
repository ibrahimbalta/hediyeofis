import { ParticipantStatus } from "@prisma/client";
import { History } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EventCard } from "@/components/events/EventCard";
import { EmptyState } from "@/components/ui/states";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";

export default async function EventHistoryPage() {
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  if (!company) return null;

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
      pageTitle="Etkinlik Geçmişi"
      breadcrumbs={[{ label: company.name }, { label: "Etkinlik Geçmişi" }]}
    >
      <div className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
            Arşiv
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
            Etkinlik Geçmişim
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Şirketinizde düzenlenen tüm aktif ve tamamlanmış hediyeleşme etkinlikleri.
          </p>
        </div>

        {events.length === 0 ? (
          <EmptyState
            icon={<History className="h-6 w-6" />}
            title="Henüz etkinlik kaydı bulunmuyor"
            description="Şirketinizde oluşturulan tüm hediyeleşme etkinlikleri burada listelenecektir."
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
                        ? "Sonucu Gör"
                        : "Zarfı Aç"
                      : "Detaylar"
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
