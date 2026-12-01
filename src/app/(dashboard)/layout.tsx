import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { getCurrentUser, getProfileImageUrl } from "@/lib/current-user";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <DashboardLayout
      isPluginEligible={Boolean(user?.isPremium)}
      profileImage={getProfileImageUrl(user?.image ?? null)}
      profileName={user?.name ?? null}
    >
      {children}
    </DashboardLayout>
  );
}