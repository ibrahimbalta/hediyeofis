import { AppShell } from "@/components/layout/AppShell";
import { WishlistForm } from "@/components/events/WishlistForm";
import { requirePageUser } from "@/lib/page-auth";

export default async function EventWishlistPage({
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
      <WishlistForm eventId={id} />
    </AppShell>
  );
}
