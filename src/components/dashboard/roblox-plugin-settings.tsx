"use client";

import { useEffect, useState } from "react";
import { Check, Copy, KeyRound, Puzzle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SUPPORT_EMAIL } from "@/lib/constants";

export function RobloxPluginSettings() {
  const [eligible, setEligible] = useState(false);
  const [eligibilityKnown, setEligibilityKnown] = useState(false);
  const [connected, setConnected] = useState(false);
  const [tokenPrefix, setTokenPrefix] = useState<string | null>(null);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadTokenStatus() {
      try {
        const response = await fetch("/api/roblox-plugin/token", { cache: "no-store" });
        const data = (await response.json()) as {
          eligible?: boolean;
          connected?: boolean;
          tokenPrefix?: string | null;
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Impossible de vérifier le plugin.");
        if (active) {
          setEligible(Boolean(data.eligible));
          setEligibilityKnown(true);
          setConnected(Boolean(data.connected));
          setTokenPrefix(data.tokenPrefix ?? null);
        }
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadTokenStatus();
    return () => {
      active = false;
    };
  }, []);

  async function createToken() {
    setWorking(true);
    setError(null);
    setCopied(false);
    try {
      const response = await fetch("/api/roblox-plugin/token", { method: "POST" });
      const data = (await response.json()) as { token?: string; error?: string };
      if (!response.ok || !data.token) {
        throw new Error(data.error ?? "Impossible de créer le jeton du plugin.");
      }
      setNewToken(data.token);
      setEligible(true);
      setEligibilityKnown(true);
      setTokenPrefix(data.token.slice(0, 12));
      setConnected(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setWorking(false);
    }
  }

  async function revokeToken() {
    setWorking(true);
    setError(null);
    try {
      const response = await fetch("/api/roblox-plugin/token", { method: "DELETE" });
      const data = (await response.json()) as { connected?: boolean; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Impossible de révoquer le jeton.");
      setConnected(false);
      setTokenPrefix(null);
      setNewToken(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setWorking(false);
    }
  }

  async function copyToken() {
    if (!newToken) return;
    try {
      await navigator.clipboard.writeText(newToken);
      setCopied(true);
    } catch {
      setError("Impossible de copier le jeton. Sélectionne-le et copie-le manuellement.");
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
          <Puzzle className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-semibold">Plugin NexDesk pour Roblox Studio</h2>
          <p className="mt-1 text-sm text-white/60">
            Le plugin peut créer des interfaces visibles, des objets et des scripts dans ton projet Studio.
            Les scripts ne sont pas lancés automatiquement.
          </p>
        </div>
      </div>

      {!loading && eligibilityKnown && !eligible ? (
        <div className="space-y-3 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
          <p className="text-sm text-white/80">
            Le plugin est réservé aux comptes Premium et Admin. Premium coûte 1 € par mois pendant 6 mois (6 € au total), puis l’accès est à vie après validation des paiements.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Demande%20Premium%20NexDesk%20AI&body=Bonjour%2C%20je%20souhaite%20obtenir%20Premium%20pour%20le%20plugin%20Roblox%20Studio.`}
            className="inline-flex h-9 items-center rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700"
          >
            Demander Premium — 1 €/mois
          </a>
          <p className="text-xs text-white/50">{SUPPORT_EMAIL}</p>
        </div>
      ) : !loading && eligibilityKnown && eligible ? (
        <div className="flex flex-wrap items-center gap-3">
          {connected ? (
            <>
              <span className="text-sm text-green-300">
                Connecté {tokenPrefix ? `(${tokenPrefix}…)` : ""}
              </span>
              <Button variant="outline" size="sm" onClick={createToken} disabled={working}>
                <KeyRound className="mr-2 h-4 w-4" />
                Remplacer le jeton
              </Button>
              <Button variant="destructive" size="sm" onClick={revokeToken} disabled={working}>
                <Trash2 className="mr-2 h-4 w-4" />
                Révoquer
              </Button>
            </>
          ) : (
            <Button onClick={createToken} disabled={working}>
              <KeyRound className="mr-2 h-4 w-4" />
              {working ? "Création…" : "Créer un jeton de connexion"}
            </Button>
          )}
        </div>
      ) : (
        <span className="text-sm text-white/50">
          {loading ? "Vérification…" : "Impossible de vérifier l’accès au plugin."}
        </span>
      )}

      {newToken && (
        <div className="space-y-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4">
          <p className="text-sm text-yellow-200">
            Copie ce jeton dans le plugin Roblox maintenant : le serveur ne peut pas le réafficher après cette création. Le remplacer invalide l’ancien.
          </p>
          <code className="block break-all rounded bg-black/50 p-3 text-xs text-white/80">
            {newToken}
          </code>
          <Button variant="outline" size="sm" onClick={copyToken}>
            {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
            {copied ? "Copié" : "Copier le jeton"}
          </Button>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <p className="text-xs text-white/45">
        Après l’installation dans Studio, configure l’URL de NexDesk et ce jeton dans le panneau du plugin.
      </p>
    </section>
  );
}
