import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { getCurrentUser, getProfileImageUrl } from "@/lib/current-user";
import { getDashboardLanguage } from "@/lib/dashboard-translations";
import { prisma } from "@/lib/prisma";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const settings = user
    ? await prisma.settings.findUnique({
        where: { userId: user.id },
        select: { language: true, theme: true, backgroundImage: true },
      })
    : null;

  return (
    <DashboardLayout
      isPluginEligible={Boolean(user?.isPremium)}
      isAdmin={Boolean(user?.isAdmin)}
      profileImage={getProfileImageUrl(user?.image ?? null)}
      profileName={user?.name ?? null}
      initialLanguage={getDashboardLanguage(settings?.language)}
      initialTheme={settings?.theme === "light" ? "light" : "dark"}
      initialHasBackground={Boolean(settings?.backgroundImage)}
    >
      {children}
    </DashboardLayout>
  );
}
