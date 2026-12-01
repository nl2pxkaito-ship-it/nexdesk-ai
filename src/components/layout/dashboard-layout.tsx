"use client";

import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { useSidebar } from "@/store/use-sidebar";

export function DashboardLayout({
  children,
  isPluginEligible,
}: {
  children: React.ReactNode;
  isPluginEligible: boolean;
}) {
  const { collapsed } = useSidebar();
  return (
    <div className="min-h-screen bg-black text-white">
      <Sidebar isPluginEligible={isPluginEligible} />
      <div className={`transition-all duration-300 ${collapsed ? "md:pl-20" : "md:pl-64"}`}>
        <Topbar />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}