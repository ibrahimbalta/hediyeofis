import { AppShell } from "@/components/layout/AppShell";
import { CommunityClient } from "@/components/events/CommunityClient";
import { requirePageUser } from "@/lib/page-auth";

export default async function EventCommunityPage({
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
      pageTitle="Topluluk Panosu"
    >
      <CommunityClient eventId={id} />
    </AppShell>
  );
}
