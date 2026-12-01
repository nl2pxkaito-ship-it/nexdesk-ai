"use client";

import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { useSidebar } from "@/store/use-sidebar";
import { DashboardLanguageProvider } from "@/components/providers/dashboard-language-provider";
import type { DashboardLanguage } from "@/lib/dashboard-translations";

export function DashboardLayout({
  children,
  isPluginEligible,
  profileImage,
  profileName,
  initialLanguage,
}: {
  children: React.ReactNode;
  isPluginEligible: boolean;
  profileImage: string | null;
  profileName: string | null;
  initialLanguage: DashboardLanguage;
}) {
  const { collapsed } = useSidebar();
  return (
    <DashboardLanguageProvider initialLanguage={initialLanguage}>
      <div className="min-h-screen bg-black text-white">
        <Sidebar isPluginEligible={isPluginEligible} />
        <div className={`transition-all duration-300 ${collapsed ? "md:pl-20" : "md:pl-64"}`}>
          <Topbar profileImage={profileImage} profileName={profileName} />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </DashboardLanguageProvider>
  );
}