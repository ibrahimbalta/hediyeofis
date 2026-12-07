import { AppShell } from "@/components/layout/AppShell";
import { EventDetailClient } from "@/components/events/EventDetailClient";
import { requirePageUser } from "@/lib/page-auth";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
    >
      <EventDetailClient eventId={id} />
    </AppShell>
  );
}
