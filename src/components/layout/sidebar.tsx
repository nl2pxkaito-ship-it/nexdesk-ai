"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard, MessageSquare, ImageIcon, Code2, History,
  Image as ImageIcon2, LayoutTemplate, Settings, User, FolderOpen,
  Bell, LifeBuoy, LogOut, Puzzle, Zap, Crown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/store/use-sidebar";
import { Logo } from "@/components/ui/logo";

const mainLinks = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "AI Chat", href: "/dashboard/chat", icon: MessageSquare },
  { label: "Image Generator", href: "/dashboard/image-gen", icon: ImageIcon },
  { label: "Lua Generator", href: "/dashboard/lua-gen", icon: Code2 },
  { label: "Workspace", href: "/dashboard/workspace", icon: FolderOpen },
  { label: "History", href: "/dashboard/history", icon: History },
  { label: "Gallery", href: "/dashboard/gallery", icon: ImageIcon2 },
  { label: "Templates", href: "/dashboard/templates", icon: LayoutTemplate },
  { label: "Premium", href: "/dashboard/premium", icon: Crown },
];

const bottomLinks = [
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
  { label: "Profile", href: "/dashboard/profile", icon: User },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar({ isPluginEligible }: { isPluginEligible: boolean }) {
  const pathname = usePathname();
  const { collapsed } = useSidebar();
  const visibleMainLinks = isPluginEligible
    ? [...mainLinks, { label: "Plugin", href: "/dashboard/plugin", icon: Puzzle }]
    : mainLinks;

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r border-white/10 bg-black/80 backdrop-blur-xl transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center px-4 border-b border-white/10">
          {collapsed ? (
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
          {!collapsed && (
            <div className="px-3 py-2 mb-2">
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Main</p>
            </div>
          )}
          {visibleMainLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href}>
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
                  {!collapsed && <span>{link.label}</span>}
                  {active && !collapsed && (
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
          {!collapsed && (
            <div className="px-3 py-2 mb-2">
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Account</p>
            </div>
          )}
          {bottomLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
                    active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {!collapsed && <span>{link.label}</span>}
                </div>
              </Link>
            );
          })}
          <Link href="/api/auth/signout">
            <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/60 hover:bg-red-500/10 hover:text-red-400 transition-all">
              <LogOut className="w-5 h-5" />
              {!collapsed && <span>Sign Out</span>}
            </div>
          </Link>
        </div>
      </div>
    </aside>
  );
}