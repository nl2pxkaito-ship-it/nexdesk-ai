"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard, MessageSquare, History,
  Image as ImageIcon2, LayoutTemplate, Settings, User, FolderOpen,
  Bell, LifeBuoy, LogOut, Puzzle, Zap, Crown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/store/use-sidebar";
import { Logo } from "@/components/ui/logo";
import { useDashboardLanguage } from "@/components/providers/dashboard-language-provider";
import { translateDashboard } from "@/lib/dashboard-translations";

const mainLinks = [
  { label: "dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "aiChat", href: "/dashboard/chat", icon: MessageSquare },
  { label: "imageGenerator", href: "/dashboard/image-gen", icon: ImageIcon2 },
  { label: "workspace", href: "/dashboard/workspace", icon: FolderOpen },
  { label: "history", href: "/dashboard/history", icon: History },
  { label: "gallery", href: "/dashboard/gallery", icon: ImageIcon2 },
  { label: "templates", href: "/dashboard/templates", icon: LayoutTemplate },
  { label: "premium", href: "/dashboard/premium", icon: Crown },
] as const;

const bottomLinks = [
  { label: "notifications", href: "/dashboard/notifications", icon: Bell },
  { label: "support", href: "/dashboard/support", icon: LifeBuoy },
  { label: "profile", href: "/dashboard/profile", icon: User },
  { label: "settings", href: "/dashboard/settings", icon: Settings },
] as const;

export function Sidebar({
  isPluginEligible,
  isAdmin,
  mobileMenuOpen,
  onNavigate,
}: {
  isPluginEligible: boolean;
  isAdmin: boolean;
  mobileMenuOpen: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const { collapsed } = useSidebar();
  const { language } = useDashboardLanguage();
  const showExpanded = !collapsed || mobileMenuOpen;
  const visibleMainLinks = [
    ...mainLinks.filter((link) => isAdmin || link.label !== "imageGenerator"),
    ...(isPluginEligible
      ? [{ label: "plugin" as const, href: "/dashboard/plugin", icon: Puzzle }]
      : []),
  ];

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen w-64 -translate-x-full border-r border-white/10 bg-black/80 backdrop-blur-xl transition-all duration-300 md:translate-x-0",
        mobileMenuOpen && "translate-x-0",
        collapsed && "md:w-20"
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center px-4 border-b border-white/10">
          {!showExpanded ? (
            <Link href="/dashboard" className="mx-auto">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center shadow-lg shadow-red-500/30">
                <span className="text-white font-bold">N</span>
              </div>
            </Link>
          ) : (
            <Logo size="small" />
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {showExpanded && (
            <div className="px-3 py-2 mb-2">
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                {translateDashboard(language, "main")}
              </p>
            </div>
          )}
          {visibleMainLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} onClick={onNavigate}>
                <motion.div
                  whileHover={{ x: 4 }}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
                    active
                      ? "bg-gradient-to-r from-red-600/20 to-red-900/10 text-white border border-red-500/20"
                      : "text-white/60 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon className={cn("w-5 h-5", active && "text-red-500")} />
                  {showExpanded && <span>{translateDashboard(language, link.label)}</span>}
                  {active && showExpanded && (
                    <motion.div layoutId="activeIndicator" className="ml-auto">
                      <Zap className="w-4 h-4 text-red-500" />
                    </motion.div>
                  )}
                </motion.div>
              </Link>
            );
          })}
        </div>

        <div className="border-t border-white/10 py-4 px-3 space-y-1">
          {showExpanded && (
            <div className="px-3 py-2 mb-2">
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">
                {translateDashboard(language, "account")}
              </p>
            </div>
          )}
          {bottomLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} onClick={onNavigate}>
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
                    active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {showExpanded && <span>{translateDashboard(language, link.label)}</span>}
                </div>
              </Link>
            );
          })}
          <Link href="/api/auth/signout" onClick={onNavigate}>
            <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/60 hover:bg-red-500/10 hover:text-red-400 transition-all">
              <LogOut className="w-5 h-5" />
              {showExpanded && <span>{translateDashboard(language, "signOut")}</span>}
            </div>
          </Link>
        </div>
      </div>
    </aside>
  );
}