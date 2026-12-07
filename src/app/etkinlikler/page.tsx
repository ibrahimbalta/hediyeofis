import { ParticipantStatus } from "@prisma/client";
import { AppShell } from "@/components/layout/AppShell";
import { EventCenterClient } from "@/components/events/EventCenterClient";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { getServerI18n } from "@/lib/i18n/server";

export default async function EventCenterPage() {
  const [{ user, company, unreadNotifications }, { t }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);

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
      },
      orderBy: { createdAt: "desc" },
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
      pageTitle={t.nav.eventCenter}
      breadcrumbs={[{ label: company.name }, { label: t.nav.eventCenter }]}
    >
      <EventCenterClient
        events={events.map((e) => ({
          id: e.id,
          title: e.title,
          description: e.description,
          type: e.type,
          status: e.status,
          eventDate: e.eventDate.toISOString(),
          minBudget: e.minBudget,
          maxBudget: e.maxBudget,
          currency: e.currency,
          joinedCount: e._count.participants,
        }))}
        totalMembers={totalMembers}
        canCreate={company.permissions.includes("events.manage")}
      />
    </AppShell>
  );
}
