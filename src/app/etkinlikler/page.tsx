import { ParticipantStatus } from "@prisma/client";
import { AppShell } from "@/components/layout/AppShell";
import { EventCenterClient } from "@/components/events/EventCenterClient";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";

export default async function EventCenterPage() {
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
      pageTitle="Etkinlik Merkezi"
      breadcrumbs={[{ label: company.name }, { label: "Etkinlik Merkezi" }]}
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
