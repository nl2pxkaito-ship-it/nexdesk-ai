"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Plus, Trash2, Star, Copy, Edit3, Check, Image as ImageIcon, MoreVertical, Search } from "lucide-react";
import { useChatStore, type Message } from "@/store/use-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function ChatPage() {
  const { chats, activeChatId, setActiveChat, createChat, deleteChat, renameChat, toggleFavorite, addMessage, updateMessage, getActiveChat } = useChatStore();
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [search, setSearch] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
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

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;
    let chatId = activeChatId;
    if (!chatId) {
      chatId = createChat();
      setActiveChat(chatId);
    }
    const userMsg: Message = { id: Math.random().toString(36).substring(2), role: "user", content: input, createdAt: new Date().toISOString() };
    addMessage(chatId, userMsg);
    setInput("");
    setIsStreaming(true);

    // Simulated streaming response
    const responses = [
      "Hello! I'm NexDesk AI, your intelligent assistant. How can I help you today?",
      "That's a great question! Let me think about it...\n\nBased on my analysis, here are the key points:\n\n1. **First consideration** - This is important\n2. **Second point** - Also relevant\n3. **Final thought** - The conclusion\n\n```lua\nlocal function example()\n    print('Hello from NexDesk!')\n    return true\nend\n```\n\nWould you like me to elaborate on any of these points?",
      "I understand what you're looking for. Here's a comprehensive answer:\n\nThe solution involves several steps:\n- Initialize the system\n- Configure parameters\n- Execute the main logic\n- Handle edge cases\n\nLet me know if you need more details!",
    ];
    const response = responses[Math.floor(Math.random() * responses.length)];
    const assistantMsg: Message = { id: Math.random().toString(36).substring(2), role: "assistant", content: "", createdAt: new Date().toISOString() };
    addMessage(chatId, assistantMsg);

    let i = 0;
    const interval = setInterval(() => {
      if (i < response.length) {
        updateMessage(chatId!, assistantMsg.id, response.substring(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setIsStreaming(false);
      }
    }, 15);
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
        {!activeChat || activeChat.messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center mb-4 shadow-lg shadow-red-500/30">
                <span className="text-white font-bold text-2xl">N</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">How can I help you today?</h2>
              <p className="text-white/60 text-sm mb-6">Start a conversation with NexDesk AI</p>
              <div className="grid grid-cols-2 gap-2">
                {["Explain quantum computing", "Write a Lua script", "Generate a logo", "Help me debug code"].map((s) => (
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
                    <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                  )}
                  {msg.role === "assistant" && editingId !== msg.id && (
                    <div className="flex gap-1 mt-2 pt-2 border-t border-white/10">
                      <button onClick={() => navigator.clipboard.writeText(msg.content)} className="p-1 hover:bg-white/10 rounded"><Copy className="w-4 h-4 text-white/60" /></button>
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
            <Button variant="outline" size="icon"><ImageIcon className="w-4 h-4" /></Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder="Message NexDesk AI..."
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