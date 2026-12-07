import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { EventWizard } from "@/components/events/EventWizard";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { getCompanyPlan } from "@/modules/billing/plans";

export default async function NewEventPage() {
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  if (!company || !company.permissions.includes("events.manage")) {
    redirect("/panel");
  }

  const [departments, planInfo] = await Promise.all([
    prisma.department.findMany({
      where: { companyId: company.id },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    getCompanyPlan(company.id),
  ]);

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle="Yeni Etkinlik Sihirbazı"
      breadcrumbs={[
        { label: "Etkinlik Merkezi", href: "/etkinlikler" },
        { label: "Yeni Etkinlik" },
      ]}
    >
      <EventWizard
        companyId={company.id}
        departments={departments}
        enabledFeatures={planInfo.plan.features}
        userRole={company.role}
        userDepartmentId={company.departmentId}
      />
    </AppShell>
  );
}
