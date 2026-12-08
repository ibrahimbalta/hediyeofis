import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { TvModeClient } from "@/components/events/TvModeClient";

export default async function EventTvModePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { company } = await requirePageUser({ requireCompany: true });
  if (!company) return null;

  const event = await prisma.event.findFirst({
    where: { id, companyId: company.id },
    select: { id: true },
  });

  if (!event) {
    redirect("/etkinlikler");
  }

  return <TvModeClient eventId={event.id} />;
}
