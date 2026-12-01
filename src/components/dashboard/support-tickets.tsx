"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { LifeBuoy, MessageSquare, Send, Ticket, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "CLOSED";

interface TicketMessage {
  id: string;
  content: string;
  createdAt: string;
  isStaff: boolean;
  sender: { id: string; name: string | null };
}

interface SupportTicket {
  id: string;
  subject: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string | null; email: string | null };
  messages: TicketMessage[];
}

const statusLabels: Record<TicketStatus, string> = {
  OPEN: "Ouvert",
  IN_PROGRESS: "En cours",
  CLOSED: "Fermé",
};

export function SupportTickets({ isAdmin }: { isAdmin: boolean }) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/support/tickets", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les tickets.");
      const data = (await response.json()) as { tickets: SupportTicket[] };
      setTickets(data.tickets);
      setSelectedId((current) =>
        current && data.tickets.some((ticket) => ticket.id === current)
          ? current
          : (data.tickets[0]?.id ?? null)
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const selectedTicket = tickets.find((ticket) => ticket.id === selectedId) ?? null;

  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWorking(true);
    setError(null);
    try {
      const response = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message: newMessage }),
      });
      if (!response.ok) throw new Error("Impossible de créer le ticket.");
      const data = (await response.json()) as { ticket: { id: string } };
      setSubject("");
      setNewMessage("");
      setSelectedId(data.ticket.id);
      await loadTickets();
      setSelectedId(data.ticket.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setWorking(false);
    }
  }

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTicket) return;

    setWorking(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/support/tickets/${selectedTicket.id}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: reply }),
        }
      );
      if (!response.ok) throw new Error("Impossible d’envoyer la réponse.");
      setReply("");
      await loadTickets();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setWorking(false);
    }
  }

  async function updateStatus(status: TicketStatus) {
    if (!selectedTicket) return;

    setWorking(true);
    setError(null);
    try {
      const response = await fetch(`/api/support/tickets/${selectedTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Impossible de modifier le statut.");
      await loadTickets();
      setSelectedId(selectedTicket.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <LifeBuoy className="h-7 w-7 text-red-400" />
          Support
          {isAdmin && (
            <span className="rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-300">
              ADMIN
            </span>
          )}
        </h1>
        <p className="mt-2 text-white/60">
          {isAdmin
            ? "Consulte les demandes et réponds aux utilisateurs."
            : "Crée une demande et suis les réponses de l’équipe."}
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <form
            onSubmit={createTicket}
            className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-4"
          >
            <h2 className="font-semibold">Nouvelle demande</h2>
            <Input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Sujet"
              minLength={5}
              maxLength={120}
              required
            />
            <textarea
              value={newMessage}
              onChange={(event) => setNewMessage(event.target.value)}
              placeholder="Décris ton problème ou ta question..."
              minLength={10}
              maxLength={5000}
              required
              rows={4}
              className="w-full resize-y rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            />
            <Button type="submit" className="w-full" disabled={working}>
              <Send className="mr-2 h-4 w-4" />
              Envoyer la demande
            </Button>
          </form>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <h2 className="flex items-center gap-2 px-2 py-2 font-semibold">
              <Ticket className="h-4 w-4 text-red-400" />
              {isAdmin ? "Tous les tickets" : "Mes demandes"}
            </h2>
            {loading ? (
              <p className="px-2 py-4 text-sm text-white/50">Chargement...</p>
            ) : tickets.length === 0 ? (
              <p className="px-2 py-4 text-sm text-white/50">Aucun ticket pour le moment.</p>
            ) : (
              <div className="space-y-1">
                {tickets.map((ticket) => (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => setSelectedId(ticket.id)}
                    className={cn(
                      "w-full rounded-lg px-3 py-3 text-left transition-colors",
                      selectedId === ticket.id
                        ? "border border-red-500/20 bg-red-500/10"
                        : "hover:bg-white/5"
                    )}
                  >
                    <span className="block truncate text-sm font-medium">{ticket.subject}</span>
                    <span className="mt-1 flex items-center justify-between gap-2 text-xs text-white/50">
                      {isAdmin ? ticket.user.email ?? ticket.user.name ?? "Utilisateur" : statusLabels[ticket.status]}
                      {isAdmin && <span>{statusLabels[ticket.status]}</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        <section className="flex min-h-[420px] flex-col overflow-hidden rounded-xl border border-white/10 bg-white/5">
          {selectedTicket ? (
            <>
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4">
                <div>
                  <h2 className="font-semibold">{selectedTicket.subject}</h2>
                  {isAdmin && (
                    <p className="mt-1 text-xs text-white/50">
                      {selectedTicket.user.name ?? "Utilisateur"} · {selectedTicket.user.email ?? "E-mail indisponible"}
                    </p>
                  )}
                </div>
                {isAdmin ? (
                  <select
                    aria-label="Statut du ticket"
                    value={selectedTicket.status}
                    onChange={(event) => void updateStatus(event.target.value as TicketStatus)}
                    disabled={working}
                    className="rounded-lg border border-white/10 bg-black px-3 py-2 text-sm text-white"
                  >
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                ) : (
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">
                    {statusLabels[selectedTicket.status]}
                  </span>
                )}
              </header>

              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {selectedTicket.messages.map((message) => (
                  <article key={message.id} className="rounded-lg border border-white/10 bg-black/30 p-4">
                    <div className="mb-2 flex items-center gap-2 text-xs text-white/50">
                      <UserRound className="h-3.5 w-3.5" />
                      <span>{message.isStaff ? "Support" : message.sender.name ?? "Utilisateur"}</span>
                      {message.isStaff && (
                        <span className="rounded-full bg-red-500/15 px-2 py-0.5 font-medium text-red-300">
                          Admin
                        </span>
                      )}
                      <span>·</span>
                      <time dateTime={message.createdAt}>
                        {new Date(message.createdAt).toLocaleString("fr-FR")}
                      </time>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-white/85">{message.content}</p>
                  </article>
                ))}
              </div>

              {selectedTicket.status === "CLOSED" ? (
                <p className="border-t border-white/10 p-4 text-sm text-white/50">
                  Ce ticket est fermé. Un administrateur peut le rouvrir.
                </p>
              ) : (
                <form onSubmit={sendReply} className="flex gap-2 border-t border-white/10 p-4">
                  <textarea
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder="Écrire une réponse..."
                    maxLength={5000}
                    required
                    rows={2}
                    className="min-w-0 flex-1 resize-y rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  />
                  <Button type="submit" size="icon" aria-label="Envoyer la réponse" disabled={working}>
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                </form>
              )}
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-white/50">
              {loading ? "Chargement des tickets..." : "Sélectionne un ticket ou crée une demande."}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
