import { Download, ExternalLink, Puzzle } from "lucide-react";
import { redirect } from "next/navigation";
import { RobloxPluginSettings } from "@/components/dashboard/roblox-plugin-settings";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/current-user";

function getCreatorStoreUrl() {
  const configuredUrl = process.env.ROBLOX_CREATOR_STORE_URL?.trim();
  if (!configuredUrl) return null;

  try {
    const url = new URL(configuredUrl);
    if (
      url.protocol === "https:" &&
      url.hostname === "create.roblox.com" &&
      /^\/store\/asset\/\d+(\/|$)/.test(url.pathname)
    ) {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export default async function RobloxPluginPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fdashboard%2Fplugin");
  if (!user.isPremium) redirect("/dashboard/settings");

  const creatorStoreUrl = getCreatorStoreUrl();
  const hasInvalidStoreUrl = Boolean(
    process.env.ROBLOX_CREATOR_STORE_URL?.trim() && !creatorStoreUrl
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <Puzzle className="h-7 w-7 text-red-400" />
          <h1 className="text-3xl font-bold">Plugin NexDesk pour Roblox Studio</h1>
        </div>
        <p className="text-white/60">
          Ajoute l’assistant NexDesk à Studio. Cette page est réservée aux comptes Premium et Admin.
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-semibold">Ajouter le plugin</h2>
        <p className="text-sm leading-6 text-white/60">
          Pour une installation directe dans Studio, le plugin doit d’abord être publié sur le
          Creator Store Roblox. En attendant, télécharge le fichier et installe-le comme plugin
          local.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href="/api/roblox-plugin/download">
              <Download className="mr-2 h-4 w-4" />
              Télécharger le plugin
            </a>
          </Button>
          {creatorStoreUrl ? (
            <Button asChild size="lg" variant="outline">
              <a href={creatorStoreUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Ajouter depuis le Creator Store
              </a>
            </Button>
          ) : (
            <Button size="lg" variant="outline" disabled>
              <ExternalLink className="mr-2 h-4 w-4" />
              Creator Store pas encore configuré
            </Button>
          )}
        </div>
        {hasInvalidStoreUrl && (
          <p role="alert" className="text-sm text-red-300">
            ROBLOX_CREATOR_STORE_URL doit être un lien HTTPS valide vers une page de plugin du Creator Store Roblox.
          </p>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-semibold">Installation et mise à jour dans Studio</h2>
        <p role="note" className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-sm leading-6 text-amber-100">
          Si Studio affiche « Classe Roblox non autorisée : WeldConstraint » ou « HingeConstraint »,
          le plugin local est ancien. Il ne se met pas à jour automatiquement : télécharge la
          version actuelle ci-dessus, supprime l’ancienne dans Plugins &gt; Manage Plugins, puis
          réinstalle-la.
        </p>
        <ol className="list-inside list-decimal space-y-2 text-sm leading-6 text-white/70">
          <li>Télécharge le fichier ci-dessus.</li>
          <li>Pour une mise à jour, supprime l’ancienne version NexDeskAI dans Plugins &gt; Manage Plugins.</li>
          <li>Dans Roblox Studio, crée un Script temporaire dans ServerStorage.</li>
          <li>Ouvre le fichier téléchargé, copie son contenu dans le Script temporaire.</li>
          <li>Sélectionne ce Script, puis choisis Plugins &gt; Save as Local Plugin.</li>
          <li>Supprime le Script temporaire : le bouton NexDesk AI apparaît dans la barre Plugins.</li>
        </ol>
        <p className="text-xs text-white/45">
          Un site ne peut pas installer un fichier directement dans une application de bureau sans
          action locale. L’installation en un clic sera disponible via le Creator Store après
          publication du plugin.
        </p>
      </section>

      <RobloxPluginSettings />
    </div>
  );
}
