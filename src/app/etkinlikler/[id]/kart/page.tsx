import { AppShell } from "@/components/layout/AppShell";
import { GiftCardClient } from "@/components/events/GiftCardClient";
import { requirePageUser } from "@/lib/page-auth";

export default async function EventGiftCardPage({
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
      pageTitle="Dijital Hediye Kartı"
    >
      <GiftCardClient eventId={id} />
    </AppShell>
  );
}
