import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { InvitationsClient } from "@/components/company/InvitationsClient";
import { requirePageUser } from "@/lib/page-auth";

export default async function InvitationsPage() {
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  if (!company || !company.permissions.includes("members.manage")) {
    redirect("/panel");
  }

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
    >
      <InvitationsClient companyId={company.id} currentUserId={user.id} />
    </AppShell>
  );
}
