import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { SupportTickets } from "@/components/dashboard/support-tickets";

export default async function SupportPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fdashboard%2Fsupport");

  return <SupportTickets isAdmin={user.isAdmin} />;
}
