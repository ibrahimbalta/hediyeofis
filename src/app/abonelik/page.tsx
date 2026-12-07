import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { BillingClient } from "@/components/billing/BillingClient";
import { requirePageUser } from "@/lib/page-auth";
import { getServerI18n } from "@/lib/i18n/server";

export default async function BillingPage() {
  const [{ user, company, unreadNotifications }, { t }] = await Promise.all([
    requirePageUser({ requireCompany: true }),
    getServerI18n(),
  ]);

  if (!company || !company.permissions.includes("billing.manage")) {
    redirect("/panel");
  }

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle={t.nav.subscription}
      breadcrumbs={[{ label: company.name }, { label: t.nav.subscription }]}
    >
      <BillingClient />
    </AppShell>
  );
}
