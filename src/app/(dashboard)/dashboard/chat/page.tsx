"use client";
import { isValidElement, useState, useRef, useEffect, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Send,
  Plus,
  Trash2,
  Star,
  Copy,
  Edit3,
  Check,
  Search,
  LockKeyhole,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import Link from "next/link";
import { useChatStore, type Message } from "@/store/use-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function getTextContent(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getTextContent).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }
  return "";
}

function CopyableCodeBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(getTextContent(children));
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <div className="my-3">
      <div className="flex justify-end">
        <Button type="button" size="sm" variant="ghost" onClick={() => void copyCode()}>
          {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
          {copied ? "Copié" : "Copier le code"}
        </Button>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-black/70 p-3">{children}</pre>
      {copyError && (
        <p role="alert" className="mt-2 text-xs text-red-300">
          Copie impossible. Sélectionne le code et copie-le manuellement.
        </p>
      )}
    </div>
  );
}

export default function ChatPage() {
  const { chats, activeChatId, setActiveChat, createChat, deleteChat, renameChat, toggleFavorite, addMessage, updateMessage, getActiveChat } = useChatStore();
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [search, setSearch] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [mode, setMode] = useState<"safe" | "uncensored">("safe");
  const [isPremium, setIsPremium] = useState<boolean | null>(null);
  const [premiumStatusLoading, setPremiumStatusLoading] = useState(true);
  const [premiumStatusError, setPremiumStatusError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeChat = getActiveChat();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages]);

  useEffect(() => {
    if (!useChatStore.persist.hasHydrated()) {
      void useChatStore.persist.rehydrate();
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadAccess() {
      try {
        const response = await fetch("/api/profile", { cache: "no-store" });
        const data = (await response.json()) as {
          profile?: { isPremium?: unknown };
          error?: string;
        };
        if (!response.ok || typeof data.profile?.isPremium !== "boolean") {
          throw new Error(data.error ?? "Impossible de vérifier l’accès Premium.");
        }
        if (active) setIsPremium(data.profile.isPremium);
      } catch {
        if (active) {
          setPremiumStatusError(
            "Impossible de vérifier l’accès Premium. Le mode Uncensored reste verrouillé."
          );
        }
      } finally {
        if (active) setPremiumStatusLoading(false);
      }
    }

    void loadAccess();
    return () => {
      active = false;
    };
  }, []);

  const handleSend = async () => {
    const prompt = input.trim();
    if (!prompt || isStreaming) return;

    const previousMessages = activeChat?.messages ?? [];
    let chatId = activeChatId;
    if (!chatId) {
      chatId = createChat();
      setActiveChat(chatId);
    }
    const userMsg: Message = { id: Math.random().toString(36).substring(2), role: "user", content: prompt, createdAt: new Date().toISOString() };
    addMessage(chatId, userMsg);
    setInput("");
    setIsStreaming(true);

    const assistantMsg: Message = { id: Math.random().toString(36).substring(2), role: "assistant", content: "", createdAt: new Date().toISOString() };
    addMessage(chatId, assistantMsg);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          messages: [
            ...previousMessages
              .filter((message) => message.content.trim())
              .map(({ role, content }) => ({ role, content })),
            { role: "user", content: prompt },
          ].slice(-20),
        }),
      });
      const data = (await response.json()) as { reply?: unknown; error?: unknown };
      if (!response.ok || typeof data.reply !== "string") {
        throw new Error(
          typeof data.error === "string" ? data.error : "NexDesk AI n’a pas pu répondre."
        );
      }
      updateMessage(chatId, assistantMsg.id, data.reply);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Une erreur est survenue.";
      updateMessage(chatId, assistantMsg.id, `Erreur : ${message}`);
    } finally {
      setIsStreaming(false);
    }
  };

  const filteredChats = chats.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()));
  const favoriteChats = filteredChats.filter((c) => c.favorite);
  const regularChats = filteredChats.filter((c) => !c.favorite);

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Sidebar */}
      <div className="w-72 border border-white/10 rounded-xl bg-white/5 backdrop-blur-xl flex flex-col overflow-hidden">
        <div className="p-3 border-b border-white/10">
          <Button onClick={() => { createChat(); }} className="w-full">
            <Plus className="w-4 h-4 mr-2" /> New Chat
          </Button>
        </div>
        <div className="p-3 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input placeholder="Search chats..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-3">
          {favoriteChats.length > 0 && (
            <div>
              <div className="px-2 py-1 text-xs font-semibold text-white/40 uppercase">Favorites</div>
              {favoriteChats.map((chat) => (
                <ChatItem key={chat.id} chat={chat} active={chat.id === activeChatId} onSelect={() => setActiveChat(chat.id)} onDelete={() => deleteChat(chat.id)} onToggleFav={() => toggleFavorite(chat.id)} onRename={(title: string) => renameChat(chat.id, title)} renamingId={renamingId} setRenamingId={setRenamingId} renameValue={renameValue} setRenameValue={setRenameValue} />
              ))}
            </div>
          )}
          {regularChats.length > 0 && (
            <div>
              <div className="px-2 py-1 text-xs font-semibold text-white/40 uppercase">Recent</div>
              {regularChats.map((chat) => (
                <ChatItem key={chat.id} chat={chat} active={chat.id === activeChatId} onSelect={() => setActiveChat(chat.id)} onDelete={() => deleteChat(chat.id)} onToggleFav={() => toggleFavorite(chat.id)} onRename={(title: string) => renameChat(chat.id, title)} renamingId={renamingId} setRenamingId={setRenamingId} renameValue={renameValue} setRenameValue={setRenameValue} />
              ))}
            </div>
          )}
          {filteredChats.length === 0 && (
            <div className="text-center text-white/40 text-sm py-8">No chats yet</div>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 border border-white/10 rounded-xl bg-white/5 backdrop-blur-xl flex flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Modèle IA</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Choisir le modèle IA">
              <button
                type="button"
                aria-pressed={mode === "safe"}
                onClick={() => setMode("safe")}
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm transition-colors",
                  mode === "safe"
                    ? "border-red-500/40 bg-red-500/15 text-white"
                    : "border-white/10 text-white/60 hover:bg-white/5"
                )}
              >
                NexDeskAI Safe
              </button>
              <button
                type="button"
                aria-pressed={mode === "uncensored"}
                aria-disabled={isPremium !== true}
                title={isPremium === true ? undefined : "Réservé aux comptes Premium"}
                disabled={isPremium !== true}
                onClick={() => setMode("uncensored")}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  mode === "uncensored"
                    ? "border-amber-400/40 bg-amber-400/10 text-amber-100"
                    : "border-white/10 text-white/60 hover:bg-white/5"
                )}
              >
                {isPremium !== true && <LockKeyhole className="h-4 w-4" />}
                NexDeskAI Uncensored
              </button>
            </div>
            <p className="text-xs text-white/45">
              {mode === "uncensored"
                ? "Réponses plus directes. Les protections de sécurité restent actives."
                : "Aide au code avec des explications et des étapes d’utilisation."}
            </p>
            {premiumStatusError && (
              <p role="alert" className="text-xs text-red-300">{premiumStatusError}</p>
            )}
          </div>
          {isPremium === false && (
            <Link
              href="/dashboard/premium"
              className="text-sm text-amber-300 underline underline-offset-4 hover:text-amber-200"
            >
              Débloquer avec Premium
            </Link>
          )}
          {premiumStatusLoading && (
            <span className="text-xs text-white/40">Vérification de l’accès Premium…</span>
          )}
        </div>

        {!activeChat || activeChat.messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center mb-4 shadow-lg shadow-red-500/30">
                <span className="text-white font-bold text-2xl">N</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">How can I help you today?</h2>
              <p className="text-white/60 text-sm mb-6">
                Décris le système à créer : code complet, fichiers et explications.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "Créer un système Roblox en Lua",
                  "Écrire un script Python complet",
                  "Créer une page HTML/CSS/JavaScript",
                  "M’aider à déboguer mon code",
                ].map((s) => (
                  <button key={s} onClick={() => setInput(s)} className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-left hover:border-red-500/30 transition-all">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto scrollbar-thin p-6 space-y-6">
            {activeChat.messages.map((msg) => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}>
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-sm">N</span>
                  </div>
                )}
                <div className={cn("max-w-[70%] rounded-2xl px-4 py-3", msg.role === "user" ? "bg-red-600 text-white" : "bg-white/10 text-white")}>
                  {editingId === msg.id ? (
                    <div className="space-y-2">
                      <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="w-full bg-black/50 rounded p-2 text-sm" rows={3} />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => { updateMessage(activeChat.id, msg.id, editContent); setEditingId(null); }}><Check className="w-4 h-4" /></Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="break-words text-sm [&_a]:text-red-300 [&_a]:underline [&_code]:rounded [&_code]:bg-black/40 [&_code]:px-1 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_p:last-child]:mb-0 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-black/70 [&_pre]:p-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5">
                      {msg.role === "assistant" ? (
                        <ReactMarkdown
                          rehypePlugins={[rehypeHighlight]}
                          components={{ pre: CopyableCodeBlock }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      ) : (
                        msg.content
                      )}
                    </div>
                  )}
                  {msg.role === "assistant" && editingId !== msg.id && (
                    <div className="flex gap-1 mt-2 pt-2 border-t border-white/10">
                      <button
                        aria-label="Copier toute la réponse"
                        onClick={() => navigator.clipboard.writeText(msg.content)}
                        className="p-1 hover:bg-white/10 rounded"
                      >
                        <Copy className="w-4 h-4 text-white/60" />
                      </button>
                      <button onClick={() => { setEditingId(msg.id); setEditContent(msg.content); }} className="p-1 hover:bg-white/10 rounded"><Edit3 className="w-4 h-4 text-white/60" /></button>
                    </div>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">U</div>
                )}
              </motion.div>
            ))}
            {isStreaming && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">N</span>
                </div>
                <div className="bg-white/10 rounded-2xl px-4 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" />
                    <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "0.1s" }} />
                    <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "0.2s" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        <div className="border-t border-white/10 p-4">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder="Décris ton projet en Lua, Python, JS, HTML, C++…"
              className="flex-1"
            />
            <Button onClick={handleSend} disabled={!input.trim() || isStreaming}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatItem({ chat, active, onSelect, onDelete, onToggleFav, onRename, renamingId, setRenamingId, renameValue, setRenameValue }: any) {
  return (
    <div className={cn("group flex items-center gap-2 rounded-lg px-3 py-2 text-sm cursor-pointer transition-all", active ? "bg-red-500/10 border border-red-500/20" : "hover:bg-white/5")}>
      {renamingId === chat.id ? (
        <Input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} onBlur={() => { onRename(renameValue); setRenamingId(null); }} onKeyDown={(e) => e.key === "Enter" && (onRename(renameValue), setRenamingId(null))} autoFocus className="h-7 text-xs" />
      ) : (
        <span onClick={onSelect} className="flex-1 truncate" onDoubleClick={() => { setRenamingId(chat.id); setRenameValue(chat.title); }}>{chat.title}</span>
      )}
      <div className="hidden group-hover:flex items-center gap-1">
        <button onClick={onToggleFav} className="p-1 hover:bg-white/10 rounded"><Star className={cn("w-3 h-3", chat.favorite ? "fill-red-500 text-red-500" : "text-white/60")} /></button>
        <button onClick={onDelete} className="p-1 hover:bg-red-500/20 rounded text-red-400"><Trash2 className="w-3 h-3" /></button>
      </div>
    </div>
  );
}