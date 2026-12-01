"use client";
import Image from "next/image";
import { Bell, Search, Sun, Moon, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSidebar } from "@/store/use-sidebar";
import { useTheme } from "@/store/use-theme";
import { useEffect, useState } from "react";
import { useDashboardLanguage } from "@/components/providers/dashboard-language-provider";
import { translateDashboard } from "@/lib/dashboard-translations";

export function Topbar({
  profileImage,
  profileName,
}: {
  profileImage: string | null;
  profileName: string | null;
}) {
  const { toggle } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const { language } = useDashboardLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-black/50 backdrop-blur-xl px-6">
      <div className="flex items-center gap-4 flex-1">
        <Button variant="ghost" size="icon" onClick={toggle}>
          <Menu className="w-5 h-5" />
        </Button>
        <div className="relative max-w-md w-full hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <Input placeholder={translateDashboard(language, "search")} className="pl-10 bg-white/5" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {mounted && (
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
        )}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        </Button>
        <div className="ml-2 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-red-500 to-red-900 text-sm font-semibold text-white shadow-lg shadow-red-500/30">
          {profileImage ? (
            <Image
              src={profileImage}
              alt={`${translateDashboard(language, "profile")} - ${profileName ?? translateDashboard(language, "user")}`}
              width={36}
              height={36}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            profileName?.trim().charAt(0).toUpperCase() || "U"
          )}
        </div>
      </div>
    </header>
  );
}