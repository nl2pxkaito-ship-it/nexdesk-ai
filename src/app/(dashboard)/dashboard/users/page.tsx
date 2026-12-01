import { redirect } from "next/navigation";
import { UserManagement } from "@/components/dashboard/user-management";
import { getCurrentUser } from "@/lib/current-user";

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fdashboard%2Fusers");
  if (!user.isOwner) redirect("/dashboard");

  return <UserManagement />;
}
