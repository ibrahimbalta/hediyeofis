import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { EventWizard } from "@/components/events/EventWizard";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { getCompanyPlan } from "@/modules/billing/plans";
import { getServerI18n } from "@/lib/i18n/server";

export default async function NewEventPage() {
  const [{ user, company, unreadNotifications }, { t }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);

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
      pageTitle={t.nav.createEvent}
      breadcrumbs={[
        { label: t.nav.eventCenter, href: "/etkinlikler" },
        { label: t.nav.createEvent },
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
