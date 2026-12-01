"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { LifeBuoy, MessageSquare, Send, Ticket, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDashboardLanguage } from "@/components/providers/dashboard-language-provider";
import {
  translateDashboard,
  type DashboardLanguage,
} from "@/lib/dashboard-translations";
import { cn } from "@/lib/utils";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "CLOSED";
type TicketPriority = "CAN_WAIT" | "NOT_TOO_URGENT" | "URGENT";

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
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string | null; email: string | null };
  messages: TicketMessage[];
}

const languageNames: Record<DashboardLanguage, string> = {
  en: "English",
  fr: "français",
  es: "español",
  de: "Deutsch",
  ar: "العربية",
};

export function SupportTickets({ isAdmin }: { isAdmin: boolean }) {
  const { language } = useDashboardLanguage();
  const t = useCallback(
    (key: Parameters<typeof translateDashboard>[1]) =>
      translateDashboard(language, key),
    [language]
  );
  const statusLabels: Record<TicketStatus, string> = {
    OPEN: t("ticketStatusOpen"),
    IN_PROGRESS: t("ticketStatusInProgress"),
    CLOSED: t("ticketStatusClosed"),
  };
  const priorityLabels: Record<TicketPriority, string> = {
    CAN_WAIT: t("ticketPriorityCanWait"),
    NOT_TOO_URGENT: t("ticketPriorityNotTooUrgent"),
    URGENT: t("ticketPriorityUrgent"),
  };
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("NOT_TOO_URGENT");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/support/tickets", { cache: "no-store" });
      if (!response.ok) throw new Error(t("supportLoadError"));
      const data = (await response.json()) as { tickets: SupportTicket[] };
      setTickets(data.tickets);
      setSelectedId((current) =>
        current && data.tickets.some((ticket) => ticket.id === current)
          ? current
          : (data.tickets[0]?.id ?? null)
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("supportLoadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const selectedTicket = tickets.find((ticket) => ticket.id === selectedId) ?? null;

  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWorking(true);
    setError(null);
    setTranslationError(null);
    try {
      const response = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message: newMessage, priority }),
      });
      if (!response.ok) throw new Error(t("supportCreateError"));
      const data = (await response.json()) as { ticket: { id: string } };
      setSubject("");
      setNewMessage("");
      setPriority("NOT_TOO_URGENT");
      setSelectedId(data.ticket.id);
      await loadTickets();
      setSelectedId(data.ticket.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("supportCreateError"));
    } finally {
      setWorking(false);
    }
  }

  async function translateDraft() {
    if (
      working ||
      translating ||
      subject.trim().length < 5 ||
      newMessage.trim().length < 10
    ) {
      return;
    }

    setTranslating(true);
    setTranslationError(null);
    try {
      const response = await fetch("/api/support/tickets/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message: newMessage, language }),
      });
      const data = (await response.json()) as {
        subject?: unknown;
        message?: unknown;
        error?: unknown;
      };
      if (
        !response.ok ||
        typeof data.subject !== "string" ||
        typeof data.message !== "string"
      ) {
        throw new Error(
          typeof data.error === "string" ? data.error : t("ticketTranslationFailed")
        );
      }

      setSubject(data.subject);
      setNewMessage(data.message);
    } catch (caught) {
      setTranslationError(
        caught instanceof Error ? caught.message : t("ticketTranslationFailed")
      );
    } finally {
      setTranslating(false);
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
      if (response.status === 409) {
        setReply("");
        await loadTickets();
        return;
      }
      if (!response.ok) throw new Error(t("supportReplyError"));
      setReply("");
      await loadTickets();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("supportReplyError"));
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
      if (!response.ok) throw new Error(t("supportStatusError"));
      await loadTickets();
      setSelectedId(selectedTicket.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("supportStatusError"));
    } finally {
      setWorking(false);
    }
  }

  async function deleteTicket() {
    if (!selectedTicket || !window.confirm(t("supportDeleteConfirm"))) return;

    setWorking(true);
    setError(null);
    try {
      const response = await fetch(`/api/support/tickets/${selectedTicket.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(t("supportDeleteError"));
      setSelectedId(null);
      await loadTickets();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("supportDeleteError"));
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <LifeBuoy className="h-7 w-7 text-red-400" />
          {t("support")}
          {isAdmin && (
            <span className="rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-300">
              ADMIN
            </span>
          )}
        </h1>
        <p className="mt-2 text-white/60">
          {isAdmin
            ? t("supportAdminDescription")
            : t("supportUserDescription")}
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
            <h2 className="font-semibold">{t("newSupportTicket")}</h2>
            <Input
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                setTranslationError(null);
              }}
              placeholder={t("ticketSubject")}
              minLength={5}
              maxLength={120}
              required
            />
            <textarea
              value={newMessage}
              onChange={(event) => {
                setNewMessage(event.target.value);
                setTranslationError(null);
              }}
              placeholder={t("ticketMessagePlaceholder")}
              minLength={10}
              maxLength={5000}
              required
              rows={4}
              className="w-full resize-y rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            />
            <label className="block space-y-1.5 text-sm">
              <span className="text-white/70">{t("ticketPriorityLabel")}</span>
              <select
                aria-label={t("ticketPriorityLabel")}
                value={priority}
                onChange={(event) => setPriority(event.target.value as TicketPriority)}
                className="w-full rounded-lg border border-white/10 bg-black px-3 py-2 text-sm text-white"
              >
                <option value="CAN_WAIT">{priorityLabels.CAN_WAIT}</option>
                <option value="NOT_TOO_URGENT">{priorityLabels.NOT_TOO_URGENT}</option>
                <option value="URGENT">{priorityLabels.URGENT}</option>
              </select>
            </label>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={
                working ||
                translating ||
                subject.trim().length < 5 ||
                newMessage.trim().length < 10
              }
              onClick={() => void translateDraft()}
            >
              {translating
                ? t("translatingTicket")
                : `${t("translateTicket")} ${languageNames[language]}`}
            </Button>
            <p className="text-xs text-white/45">{t("ticketTranslationNotice")}</p>
            {translationError && (
              <p role="alert" className="text-sm text-red-300">
                {translationError}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={working || translating}>
              <Send className="mr-2 h-4 w-4" />
              {t("submitSupportTicket")}
            </Button>
          </form>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <h2 className="flex items-center gap-2 px-2 py-2 font-semibold">
              <Ticket className="h-4 w-4 text-red-400" />
              {isAdmin ? t("allSupportTickets") : t("mySupportRequests")}
            </h2>
            {loading ? (
              <p className="px-2 py-4 text-sm text-white/50">{t("loadingSupportTickets")}</p>
            ) : tickets.length === 0 ? (
              <p className="px-2 py-4 text-sm text-white/50">{t("noSupportTickets")}</p>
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
                      <span className="truncate">
                        {isAdmin
                          ? ticket.user.email ?? ticket.user.name ?? t("supportUser")
                          : statusLabels[ticket.status]}
                      </span>
                      <span className="shrink-0">{priorityLabels[ticket.priority]}</span>
                    </span>
                    {isAdmin && (
                      <span className="mt-1 block text-xs text-white/50">
                        {statusLabels[ticket.status]}
                      </span>
                    )}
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
                  <p className="mt-1 text-xs text-white/60">
                    {t("ticketPriorityLabel")}: {priorityLabels[selectedTicket.priority]}
                  </p>
                  {isAdmin && (
                    <p className="mt-1 text-xs text-white/50">
                      {selectedTicket.user.name ?? t("supportUser")} · {selectedTicket.user.email ?? t("supportEmailUnavailable")}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {isAdmin ? (
                    <select
                      aria-label={t("ticketStatusLabel")}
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
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void deleteTicket()}
                    disabled={working}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {t("supportDeleteTicket")}
                  </Button>
                </div>
              </header>

              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {selectedTicket.messages.map((message) => (
                  <article key={message.id} className="rounded-lg border border-white/10 bg-black/30 p-4">
                    <div className="mb-2 flex items-center gap-2 text-xs text-white/50">
                      <UserRound className="h-3.5 w-3.5" />
                      <span>{message.isStaff ? t("supportStaff") : message.sender.name ?? t("supportUser")}</span>
                      {message.isStaff && (
                        <span className="rounded-full bg-red-500/15 px-2 py-0.5 font-medium text-red-300">
                          {t("supportAdminRole")}
                        </span>
                      )}
                      <span>·</span>
                      <time dateTime={message.createdAt}>
                        {new Date(message.createdAt).toLocaleString(language)}
                      </time>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-white/85">{message.content}</p>
                  </article>
                ))}
              </div>

              {selectedTicket.status === "CLOSED" ? (
                <p className="border-t border-white/10 p-4 text-sm text-white/50">
                  {t("closedTicketNotice")}
                </p>
              ) : (
                <form onSubmit={sendReply} className="flex gap-2 border-t border-white/10 p-4">
                  <textarea
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder={t("writeSupportReply")}
                    maxLength={5000}
                    required
                    rows={2}
                    className="min-w-0 flex-1 resize-y rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  />
                  <Button type="submit" size="icon" aria-label={t("sendSupportReply")} disabled={working}>
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                </form>
              )}
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-white/50">
              {loading ? t("loadingSupportTickets") : t("selectOrCreateSupportTicket")}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
