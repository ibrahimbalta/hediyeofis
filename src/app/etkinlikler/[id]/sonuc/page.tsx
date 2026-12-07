import { AppShell } from "@/components/layout/AppShell";
import { GiftResultClient } from "@/components/events/GiftResultClient";
import { requirePageUser } from "@/lib/page-auth";

export default async function GiftResultPage({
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
      <GiftResultClient eventId={id} />
    </AppShell>
  );
}
