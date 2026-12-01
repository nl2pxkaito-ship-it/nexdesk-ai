"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { useSidebar } from "@/store/use-sidebar";
import { useTheme } from "@/store/use-theme";
import { DashboardLanguageProvider } from "@/components/providers/dashboard-language-provider";
import type { DashboardLanguage } from "@/lib/dashboard-translations";

export function DashboardLayout({
  children,
  isPluginEligible,
  isAdmin,
  profileImage,
  profileName,
  initialLanguage,
  initialTheme,
  initialHasBackground,
}: {
  children: React.ReactNode;
  isPluginEligible: boolean;
  isAdmin: boolean;
  profileImage: string | null;
  profileName: string | null;
  initialLanguage: DashboardLanguage;
  initialTheme: "dark" | "light";
  initialHasBackground: boolean;
}) {
  const { collapsed } = useSidebar();
  const { theme, setTheme } = useTheme();
  const [themeReady, setThemeReady] = useState(false);
  const [hasBackground, setHasBackground] = useState(initialHasBackground);

  useEffect(() => {
    setTheme(initialTheme);
    setThemeReady(true);
  }, [initialTheme, setTheme]);

  useEffect(() => {
    const handleBackgroundUpdated = (event: Event) => {
      setHasBackground((event as CustomEvent<boolean>).detail);
    };
    window.addEventListener("background-image-updated", handleBackgroundUpdated);
    return () => window.removeEventListener("background-image-updated", handleBackgroundUpdated);
  }, []);

  const activeTheme = themeReady ? theme : initialTheme;
  const overlay =
    activeTheme === "dark"
      ? "rgba(0, 0, 0, 0.62)"
      : "rgba(248, 250, 252, 0.38)";
  return (
    <DashboardLanguageProvider initialLanguage={initialLanguage}>
      <div
        data-theme={activeTheme}
        className={`dashboard-theme min-h-screen bg-black text-white ${activeTheme}`}
        style={{
          backgroundImage: hasBackground ? `linear-gradient(${overlay}, ${overlay}), url("/api/profile/background")` : undefined,
          backgroundAttachment: "fixed",
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <Sidebar isPluginEligible={isPluginEligible} isAdmin={isAdmin} />
        <div className={`transition-all duration-300 ${collapsed ? "md:pl-20" : "md:pl-64"}`}>
          <Topbar profileImage={profileImage} profileName={profileName} />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </DashboardLanguageProvider>
  );
}
