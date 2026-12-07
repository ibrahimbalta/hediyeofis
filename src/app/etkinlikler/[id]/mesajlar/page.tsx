import { AppShell } from "@/components/layout/AppShell";
import { MessagesClient } from "@/components/events/MessagesClient";
import { requirePageUser } from "@/lib/page-auth";

export default async function EventMessagesPage({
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
      pageTitle="Gizli Mesajlaşma"
    >
      <MessagesClient eventId={id} />
    </AppShell>
  );
}
