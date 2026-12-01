"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type ManagedUser = {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  plan: string;
  discordId: string | null;
  createdAt: string;
};

type UserAccess = Pick<ManagedUser, "role" | "plan">;

export function UserManagement() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [drafts, setDrafts] = useState<Record<string, UserAccess>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        const response = await fetch("/api/admin/users", { cache: "no-store" });
        const data = (await response.json()) as {
          users?: ManagedUser[];
          error?: unknown;
        };
        if (!response.ok || !data.users) {
          throw new Error(
            typeof data.error === "string" ? data.error : "Impossible de charger les comptes."
          );
        }
        if (active) {
          setUsers(data.users);
          setDrafts(
            Object.fromEntries(
              data.users.map((user) => [
                user.id,
                { role: user.role, plan: user.plan },
              ])
            )
          );
        }
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadUsers();
    return () => {
      active = false;
    };
  }, []);

  function updateDraft(userId: string, change: Partial<UserAccess>) {
    setDrafts((current) => ({
      ...current,
      [userId]: { ...current[userId], ...change },
    }));
    setError(null);
    setNotice(null);
  }

  async function saveUser(userId: string) {
    const access = drafts[userId];
    if (!access) return;

    setSavingId(userId);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...access }),
      });
      const data = (await response.json()) as {
        user?: Pick<ManagedUser, "id" | "name" | "email" | "role" | "plan">;
        error?: unknown;
      };
      const updatedUser = data.user;
      if (!response.ok || !updatedUser) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : "Impossible d’enregistrer les accès."
        );
      }

      setUsers((current) =>
        current.map((user) => (user.id === userId ? { ...user, ...updatedUser } : user))
      );
      setDrafts((current) => ({
        ...current,
        [userId]: { role: updatedUser.role, plan: updatedUser.plan },
      }));
      setNotice("Accès enregistrés. La modification prend effet immédiatement.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Gestion des accès</h1>
        <p className="mt-2 text-white/60">
          Seul le propriétaire configuré peut attribuer les rôles Admin et Premium.
          Premium est accordé à vie après vérification des six paiements de 1 €.
        </p>
      </header>

      {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-green-500/10 p-3 text-sm text-green-300">{notice}</p>}

      {loading ? (
        <p className="text-sm text-white/50">Chargement des comptes…</p>
      ) : users.length === 0 ? (
        <p className="text-sm text-white/50">Aucun compte trouvé.</p>
      ) : (
        <div className="space-y-3">
          {users.map((user) => {
            const draft = drafts[user.id] ?? { role: user.role, plan: user.plan };
            const changed = draft.role !== user.role || draft.plan !== user.plan;

            return (
              <article
                key={user.id}
                className="grid gap-4 rounded-xl border border-white/10 bg-white/5 p-4 lg:grid-cols-[minmax(0,1fr)_160px_180px_auto] lg:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{user.name ?? "Sans nom"}</p>
                  <p className="truncate text-sm text-white/60">{user.email ?? "Sans e-mail"}</p>
                  <p className="mt-1 text-xs text-white/40">
                    Discord : {user.discordId ?? "non lié"} · Inscription :{" "}
                    {new Date(user.createdAt).toISOString().slice(0, 10)}
                  </p>
                </div>

                <label className="space-y-1 text-xs text-white/50">
                  Rôle
                  <select
                    value={draft.role}
                    onChange={(event) =>
                      updateDraft(user.id, { role: event.target.value })
                    }
                    className="block w-full rounded-lg border border-white/10 bg-black px-3 py-2 text-sm text-white"
                  >
                    <option value="USER">Utilisateur</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs text-white/50">
                  Offre
                  <select
                    value={draft.plan}
                    onChange={(event) =>
                      updateDraft(user.id, { plan: event.target.value })
                    }
                    className="block w-full rounded-lg border border-white/10 bg-black px-3 py-2 text-sm text-white"
                  >
                    <option value="FREE">Gratuit</option>
                    <option value="PREMIUM">Premium à vie</option>
                  </select>
                </label>

                <Button
                  size="sm"
                  disabled={!changed || savingId !== null}
                  onClick={() => void saveUser(user.id)}
                >
                  {savingId === user.id ? "Enregistrement…" : "Enregistrer"}
                </Button>
              </article>
            );
          })}
        </div>
      )}
      <p className="text-xs text-white/40">Les 200 comptes les plus récents sont affichés.</p>
    </div>
  );
}
