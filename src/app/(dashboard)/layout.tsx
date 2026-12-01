import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { getCurrentUser } from "@/lib/current-user";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <DashboardLayout isPluginEligible={Boolean(user?.isPremium)}>
      {children}
    </DashboardLayout>
  );
}