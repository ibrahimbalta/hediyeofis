import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { BillingClient } from "@/components/billing/BillingClient";
import { requirePageUser } from "@/lib/page-auth";

export default async function BillingPage() {
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  if (!company || !company.permissions.includes("billing.manage")) {
    redirect("/panel");
  }

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle="Abonelik & Planlar"
      breadcrumbs={[{ label: company.name }, { label: "Abonelik" }]}
    >
      <BillingClient />
    </AppShell>
  );
}
