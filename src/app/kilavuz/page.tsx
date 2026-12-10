import { AppShell } from "@/components/layout/AppShell";
import { UserGuideClient } from "@/components/guide/UserGuideClient";
import { requirePageUser } from "@/lib/page-auth";
import { getServerI18n } from "@/lib/i18n/server";

export default async function UserGuidePage() {
  const [{ user, company, unreadNotifications }, { locale }] = await Promise.all([
    requirePageUser({ requireCompany: false }),
    getServerI18n(),
  ]);

  const title =
    locale === "tr"
      ? "Kullanım Kılavuzu"
      : locale === "de"
        ? "Benutzerhandbuch"
        : "User Guide";

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
      pageTitle={title}
      breadcrumbs={[
        ...(company ? [{ label: company.name }] : []),
        { label: title },
      ]}
    >
      <UserGuideClient />
    </AppShell>
  );
}
