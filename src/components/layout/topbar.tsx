"use client";
import Link from "next/link";
import Image from "next/image";
import { Bell, Search, Sun, Moon, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/store/use-theme";
import { useEffect, useState } from "react";
import { useDashboardLanguage } from "@/components/providers/dashboard-language-provider";
import { translateDashboard } from "@/lib/dashboard-translations";

export function Topbar({
  profileImage,
  profileName,
  onMenuToggle,
}: {
  profileImage: string | null;
  profileName: string | null;
  onMenuToggle: () => void;
}) {
  const { theme, setTheme } = useTheme();
  const { language } = useDashboardLanguage();
  const [mounted, setMounted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [themeSaving, setThemeSaving] = useState(false);
  const [themeError, setThemeError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  async function changeTheme() {
    if (themeSaving) return;
    const previousTheme = theme;
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    setThemeSaving(true);
    setThemeError(null);

    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: nextTheme }),
      });
      const data = (await response.json()) as { error?: unknown };
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : translateDashboard(language, "saveThemeError"));
      }
    } catch (caught) {
      setTheme(previousTheme);
      setThemeError(caught instanceof Error ? caught.message : translateDashboard(language, "saveThemeError"));
    } finally {
      setThemeSaving(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadUnreadCount() {
      try {
        const response = await fetch("/api/notifications?summary=1", {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Unable to load unread notifications.");
        const data = (await response.json()) as { unreadCount: number };
        if (typeof data.unreadCount !== "number") {
          throw new Error("Invalid unread notification count.");
        }
        if (active) setUnreadCount(data.unreadCount);
      } catch (error) {
        console.error("Failed to load unread notifications.", error);
      }
    }

    const handleNotificationsUpdated = () => void loadUnreadCount();
    void loadUnreadCount();
    const interval = window.setInterval(() => void loadUnreadCount(), 30_000);
    window.addEventListener("notifications:updated", handleNotificationsUpdated);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener(
        "notifications:updated",
        handleNotificationsUpdated
      );
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-black/50 backdrop-blur-xl px-6">
      <div className="flex items-center gap-4 flex-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuToggle}
          aria-label={translateDashboard(language, "toggleMenu")}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <div className="relative max-w-md w-full hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <Input placeholder={translateDashboard(language, "search")} className="pl-10 bg-white/5" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {mounted && (
          <Button variant="ghost" size="icon" onClick={() => void changeTheme()} disabled={themeSaving} aria-label={translateDashboard(language, theme === "dark" ? "lightMode" : "darkMode")}>
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
        )}
        {themeError && (
          <p role="alert" className="max-w-40 text-xs text-red-400">
            {themeError}
          </p>
        )}
        <Link
          href="/dashboard/notifications"
          aria-label={`${translateDashboard(language, "notifications")}${
            unreadCount > 0 ? ` (${unreadCount})` : ""
          }`}
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>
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
