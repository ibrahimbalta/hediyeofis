import { redirect } from "next/navigation";
import { getSessionUser, isSystemAdmin } from "@/lib/session";

export default async function SuperAdminEntryPage() {
  const user = await getSessionUser();
  if (user && isSystemAdmin(user.role)) {
    redirect("/sistem-yonetimi");
  }
  redirect("/super-admin/giris");
}
