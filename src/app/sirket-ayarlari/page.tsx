import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { CompanySettingsClient } from "@/components/company/CompanySettingsClient";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { getServerI18n } from "@/lib/i18n/server";
import { getCompanyWebhookSettings } from "@/lib/webhooks";
import { getCompanyCelebrations, sortCelebrationsByUpcoming } from "@/lib/celebrations";
import { getCompanyPlan, hasFeature } from "@/modules/billing/plans";

export default async function CompanySettingsPage() {
  const [{ user, company, unreadNotifications }, { t }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);

  if (
    !company ||
    (!company.permissions.includes("company.manage") &&
      !company.permissions.includes("departments.manage"))
  ) {
    redirect("/panel");
  }

  const [companyRow, departments, planInfo, webhookSettings, rawCelebrations] = await Promise.all([
    prisma.company.findUnique({ where: { id: company.id } }),
    prisma.department.findMany({
      where: { companyId: company.id },
      include: { _count: { select: { memberships: { where: { isActive: true } } } } },
      orderBy: { name: "asc" },
    }),
    getCompanyPlan(company.id),
    getCompanyWebhookSettings(company.id),
    getCompanyCelebrations(company.id),
  ]);

  if (!companyRow) redirect("/panel");

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle={t.nav.companySettings}
      breadcrumbs={[{ label: company.name }, { label: t.nav.companySettings }]}
    >
      <CompanySettingsClient
        company={{
          id: companyRow.id,
          name: companyRow.name,
          industry: companyRow.industry,
          description: companyRow.description,
          website: companyRow.website,
          logoUrl: companyRow.logoUrl,
          brandColor: companyRow.brandColor,
        }}
        departments={departments.map((d) => ({
          id: d.id,
          name: d.name,
          memberCount: d._count.memberships,
        }))}
        webhookSettings={webhookSettings}
        celebrations={sortCelebrationsByUpcoming(rawCelebrations)}
        canManageCompany={company.permissions.includes("company.manage")}
        canManageDepartments={company.permissions.includes("departments.manage")}
        hasDepartmentsFeature={hasFeature(planInfo.tier, "departments")}
        hasBrandingFeature={hasFeature(planInfo.tier, "branding")}
      />
    </AppShell>
  );
}
