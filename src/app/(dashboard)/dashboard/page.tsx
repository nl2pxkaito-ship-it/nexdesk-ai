import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, LifeBuoy, Ticket, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fdashboard");

  if (!user.isAdmin) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-white/10 bg-white/5 p-8">
        <h1 className="text-2xl font-bold">Dashboard administrateur</h1>
        <p className="text-white/60">
          Les statistiques globales sont réservées aux administrateurs.
        </p>
        <Link
          href="/dashboard/support"
          className="inline-flex items-center gap-2 text-red-400 hover:text-red-300"
        >
          Contacter le support <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const [registeredUsers, openTickets] = await Promise.all([
    prisma.user.count(),
    prisma.supportTicket.count({ where: { status: "OPEN" } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-2 text-white/60">
          Vue d’ensemble de NexDesk AI et de l’assistance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Comptes inscrits"
          value={registeredUsers}
          description="Nombre total de comptes créés"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Tickets ouverts"
          value={openTickets}
          description="Demandes en attente de traitement"
          icon={<Ticket className="h-5 w-5" />}
        />
      </div>

      <Link
        href="/dashboard/support"
        className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-5 transition-colors hover:border-red-500/30"
      >
        <span className="flex items-center gap-3">
          <LifeBuoy className="h-5 w-5 text-red-400" />
          <span>
            <span className="block font-medium">Gérer l’assistance</span>
            <span className="text-sm text-white/60">
              Consulter et traiter les tickets des utilisateurs
            </span>
          </span>
        </span>
        <ArrowRight className="h-5 w-5 text-white/50 transition-transform group-hover:translate-x-1" />
      </Link>

      {user.isOwner && (
        <Link
          href="/dashboard/users"
          className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-5 transition-colors hover:border-red-500/30"
        >
          <span className="flex items-center gap-3">
            <Users className="h-5 w-5 text-red-400" />
            <span>
              <span className="block font-medium">Gérer les accès Premium et Admin</span>
              <span className="text-sm text-white/60">
                Réservé au propriétaire du serveur
              </span>
            </span>
          </span>
          <ArrowRight className="h-5 w-5 text-white/50 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-center justify-between text-white/60">
        <span>{label}</span>
        {icon}
      </div>
      <p className="mt-4 text-4xl font-bold">{value.toLocaleString("fr-FR")}</p>
      <p className="mt-2 text-sm text-white/50">{description}</p>
    </div>
  );
}
