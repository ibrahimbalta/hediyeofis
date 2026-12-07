import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { MysteryEnvelopeClient } from "@/components/events/MysteryEnvelopeClient";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";

export default async function MysteryEnvelopePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  if (!company) return null;

  // Fetch ONLY event title & type (never preload assignment data!)
  const event = await prisma.event.findFirst({
    where: { id, companyId: company.id },
    select: { id: true, title: true, type: true },
  });

  if (!event) {
    redirect("/panel");
  }

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle="Gizemli Zarf"
      breadcrumbs={[
        { label: "Etkinlik Merkezi", href: "/etkinlikler" },
        { label: event.title, href: `/etkinlikler/${event.id}` },
        { label: "Gizemli Zarf" },
      ]}
    >
      <MysteryEnvelopeClient
        eventId={event.id}
        eventTitle={event.title}
        eventType={event.type}
      />
    </AppShell>
  );
}
