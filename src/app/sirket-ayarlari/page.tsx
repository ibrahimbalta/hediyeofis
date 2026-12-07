import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { CompanySettingsClient } from "@/components/company/CompanySettingsClient";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { getCompanyPlan, hasFeature } from "@/modules/billing/plans";

export default async function CompanySettingsPage() {
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  if (
    !company ||
    (!company.permissions.includes("company.manage") &&
      !company.permissions.includes("departments.manage"))
  ) {
    redirect("/panel");
  }

  const [companyRow, departments, planInfo] = await Promise.all([
    prisma.company.findUnique({ where: { id: company.id } }),
    prisma.department.findMany({
      where: { companyId: company.id },
      include: { _count: { select: { memberships: { where: { isActive: true } } } } },
      orderBy: { name: "asc" },
    }),
    getCompanyPlan(company.id),
  ]);

  if (!companyRow) redirect("/panel");

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle="Şirket Ayarları"
      breadcrumbs={[{ label: company.name }, { label: "Şirket Ayarları" }]}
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
        canManageCompany={company.permissions.includes("company.manage")}
        canManageDepartments={company.permissions.includes("departments.manage")}
        hasDepartmentsFeature={hasFeature(planInfo.tier, "departments")}
        hasBrandingFeature={hasFeature(planInfo.tier, "branding")}
      />
    </AppShell>
  );
}
