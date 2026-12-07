import { AppShell } from "@/components/layout/AppShell";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { requirePageUser } from "@/lib/page-auth";

export default async function ProfilePage() {
  const { user, company, unreadNotifications } = await requirePageUser();

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
    >
      <ProfileForm
        initial={{
          name: user.name,
          email: user.email,
          department: user.department ?? "",
          jobTitle: user.jobTitle ?? "",
        }}
      />
    </AppShell>
  );
}
