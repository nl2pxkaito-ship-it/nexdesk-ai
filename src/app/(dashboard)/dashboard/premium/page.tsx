import { redirect } from "next/navigation";
import Link from "next/link";
import { Check, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SUPPORT_EMAIL } from "@/lib/constants";
import { getCurrentUser } from "@/lib/current-user";

const benefits = [
  "Mode NexDeskAI Uncensored pour des réponses plus directes, avec protections de sécurité maintenues.",
  "Plugin NexDesk pour Roblox Studio : crée des objets, des interfaces et des scripts à relire.",
  "Génération assistée de contenu pour les projets Roblox que tu es autorisé à modifier.",
  "Accès Premium à vie après vérification des six paiements.",
];

export default async function PremiumPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fdashboard%2Fpremium");

  const paymentLink = `mailto:${SUPPORT_EMAIL}?subject=Demande%20Premium%20NexDesk%20AI&body=Bonjour%2C%20je%20souhaite%20activer%20Premium.%20Mon%20compte%20NexDesk%20est%20%3A%20${encodeURIComponent(user.email ?? "")}`;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-300">
          <Crown className="h-7 w-7" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-widest text-amber-300">NexDesk Premium</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Premium à vie après six paiements</h1>
        <p className="mx-auto mt-3 max-w-2xl text-white/60">
          Six paiements de 1 € (6 € au total), puis Premium à vie après vérification par le propriétaire.
        </p>
      </header>

      {user.isPremium ? (
        <section className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-6 text-center">
          <p className="font-semibold text-amber-200">
            {user.isAdmin ? "Les accès Admin sont actifs sur ton compte." : "Premium est actif sur ton compte."}
          </p>
          {!user.isAdmin && <p className="mt-1 text-sm text-white/60">Ton accès reste actif à vie.</p>}
        </section>
      ) : (
        <section className="grid gap-8 rounded-2xl border border-white/10 bg-white/5 p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <h2 className="text-xl font-semibold">Avantages Premium</h2>
            <ul className="mt-5 space-y-4">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex gap-3 text-sm text-white/75">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-5">
            <p className="text-sm text-white/50">Paiement manuel</p>
            <p className="mt-2 text-3xl font-bold">1 € <span className="text-base font-normal text-white/50">/ mois</span></p>
            <p className="mt-1 text-sm text-white/60">Pendant 6 mois · 6 € au total</p>
            <ol className="mt-5 list-inside list-decimal space-y-2 text-sm text-white/70">
              <li>Contacte le support pour recevoir les instructions de paiement.</li>
              <li>Effectue six paiements de 1 € et conserve les confirmations.</li>
              <li>Le propriétaire vérifie les paiements et active Premium à vie.</li>
            </ol>
            <Link href={paymentLink} className="mt-6 block">
              <Button className="w-full"><Crown className="mr-2 h-4 w-4" /> Demander Premium</Button>
            </Link>
            <p className="mt-3 text-center text-xs text-white/40">{SUPPORT_EMAIL}</p>
          </div>
        </section>
      )}
    </div>
  );
}
