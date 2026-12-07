import { AppShell } from "@/components/layout/AppShell";
import { NotificationsClient } from "@/components/notifications/NotificationsClient";
import { requirePageUser } from "@/lib/page-auth";

export default async function NotificationsPage() {
  const { user, company, unreadNotifications } = await requirePageUser();

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
    >
      <NotificationsClient />
    </AppShell>
  );
}
