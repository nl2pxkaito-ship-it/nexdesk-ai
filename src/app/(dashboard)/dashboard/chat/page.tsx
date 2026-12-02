"use client";
import {
  isValidElement,
  useState,
  useRef,
  useEffect,
  type ChangeEvent,
  type ReactNode,
} from "react";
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
  ChevronDown,
  Download,
  ImagePlus,
  Music,
  Menu,
  X,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import Link from "next/link";
import { useChatStore, type Message } from "@/store/use-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogoMark } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { useDashboardLanguage } from "@/components/providers/dashboard-language-provider";
import { translateDashboard } from "@/lib/dashboard-translations";
import { buildChatContext } from "@/lib/chat-history";
import { MAX_CHAT_USER_MESSAGE_CHARS } from "@/lib/chat-limits";
import { createProjectZip, extractProjectFiles } from "@/lib/project-archive";

const MAX_CHAT_IMAGE_BYTES = 3_000_000;
const MAX_CHAT_IMAGE_COUNT = 6;
const MAX_CHAT_AUDIO_BYTES = 10_000_000;
const MAX_CHAT_AUDIO_COUNT = 3;
type ChatImageMimeType = "image/jpeg" | "image/png" | "image/webp";
const CHAT_IMAGE_TYPES: readonly ChatImageMimeType[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

type SelectedChatImage = {
  file: File;
  previewUrl: string;
};

type ChatImagePayload = {
  mimeType: ChatImageMimeType;
  data: string;
};

type ChatAudioMimeType =
  | "audio/mpeg"
  | "audio/mp3"
  | "audio/wav"
  | "audio/wave"
  | "audio/x-wav"
  | "audio/mp4"
  | "audio/aac"
  | "audio/ogg";

type SelectedChatAudio = {
  file: File;
  previewUrl: string;
};

type ChatAudioPayload = {
  mimeType: ChatAudioMimeType;
  data: string;
  name: string;
};

function isChatImageMimeType(value: string): value is ChatImageMimeType {
  return CHAT_IMAGE_TYPES.some((type) => type === value);
}

function isChatAudioMimeType(value: string): value is ChatAudioMimeType {
  return [
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/wave",
    "audio/x-wav",
    "audio/mp4",
    "audio/aac",
    "audio/ogg",
  ].includes(value);
}

function parseChatImageDataUrl(dataUrl: string): ChatImagePayload | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (
    !match ||
    !isChatImageMimeType(match[1]) ||
    match[2].length > 4_000_000 ||
    match[2].length % 4 !== 0
  ) {
    return null;
  }
  return { mimeType: match[1], data: match[2] };
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Image could not be read."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Image could not be read."));
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("File could not be read."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("File could not be read."));
    reader.readAsDataURL(file);
  });
}

function parseChatFileDataUrl(
  dataUrl: string,
): { mimeType: ChatImageMimeType | ChatAudioMimeType; data: string } | null {
  const match = /^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match || match[2].length % 4 !== 0) return null;
  const mimeType = match[1];
  if (isChatImageMimeType(mimeType) || isChatAudioMimeType(mimeType)) {
    return { mimeType, data: match[2] };
  }
  return null;
}

function getTextContent(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getTextContent).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }
  return "";
}

function getCodeLanguage(node: ReactNode): string | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const language = getCodeLanguage(child);
      if (language) return language;
    }
    return null;
  }
  if (!isValidElement<{ className?: string; children?: ReactNode }>(node)) {
    return null;
  }

  const match = node.props.className?.match(/(?:^|\s)language-([a-z0-9#+.-]+)/i);
  return match?.[1]?.toLowerCase() ?? getCodeLanguage(node.props.children);
}

function getChatFilename(title: string): string {
  return (
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "nexdesk-reponse"
  );
}

const codeExtensions: Record<string, string> = {
  bash: "sh",
  c: "c",
  "c#": "cs",
  cs: "cs",
  cpp: "cpp",
  "c++": "cpp",
  csharp: "cs",
  css: "css",
  go: "go",
  html: "html",
  java: "java",
  javascript: "js",
  jsx: "jsx",
  js: "js",
  json: "json",
  kotlin: "kt",
  lua: "lua",
  luau: "luau",
  markdown: "md",
  md: "md",
  php: "php",
  powershell: "ps1",
  py: "py",
  python: "py",
  ruby: "rb",
  rust: "rs",
  sh: "sh",
  shell: "sh",
  sql: "sql",
  swift: "swift",
  ts: "ts",
  tsx: "tsx",
  typescript: "ts",
  txt: "txt",
  xml: "xml",
  yaml: "yml",
  yml: "yml",
};

function CopyableCodeBlock({ children }: { children?: ReactNode }) {
  const { language } = useDashboardLanguage();
  const t = (key: Parameters<typeof translateDashboard>[1]) =>
    translateDashboard(language, key);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [downloadError, setDownloadError] = useState(false);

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

  function downloadCode() {
    try {
      const codeLanguage = getCodeLanguage(children);
      const extension = codeLanguage ? codeExtensions[codeLanguage] ?? "txt" : "txt";
      const blob = new Blob([getTextContent(children)], {
        type: "text/plain;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `nexdesk-code.${extension}`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadError(false);
    } catch {
      setDownloadError(true);
    }
  }

  return (
    <div className="my-3">
      <div className="flex justify-end gap-1">
        <Button type="button" size="sm" variant="ghost" onClick={downloadCode}>
          <Download className="mr-2 h-4 w-4" />
          {t("downloadCode")}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => void copyCode()}>
          {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
          {copied ? t("copied") : t("copyCode")}
        </Button>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-black/70 p-3">{children}</pre>
      {copyError && (
        <p role="alert" className="mt-2 text-xs text-red-300">
          {t("copyError")}
        </p>
      )}
      {downloadError && (
        <p role="alert" className="mt-2 text-xs text-red-300">
          {t("downloadError")}
        </p>
      )}
    </div>
  );
}

export default function ChatPage() {
  const { chats, activeChatId, setActiveChat, createChat, deleteChat, renameChat, toggleFavorite, addMessage, updateMessage, getActiveChat } = useChatStore();
  const { language } = useDashboardLanguage();
  const t = (key: Parameters<typeof translateDashboard>[1]) =>
    translateDashboard(language, key);
  const [input, setInput] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);
  const [downloadAnswerErrorId, setDownloadAnswerErrorId] = useState<string | null>(null);
  const [downloadProjectErrorId, setDownloadProjectErrorId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [search, setSearch] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [mode, setMode] = useState<"safe" | "uncensored">("safe");
  const [isPremium, setIsPremium] = useState<boolean | null>(null);
  const [premiumStatusLoading, setPremiumStatusLoading] = useState(true);
  const [premiumStatusError, setPremiumStatusError] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const modelPickerRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pendingSendRef = useRef(false);
  const [selectedImages, setSelectedImages] = useState<SelectedChatImage[]>([]);
  const [selectedAudios, setSelectedAudios] = useState<SelectedChatAudio[]>([]);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [chatHistoryOpen, setChatHistoryOpen] = useState(false);
  const activeChat = getActiveChat();

  useEffect(() => {
    if (!chatHistoryOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setChatHistoryOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [chatHistoryOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const closeHistoryOnDesktop = () => {
      if (desktopQuery.matches) setChatHistoryOpen(false);
    };

    desktopQuery.addEventListener("change", closeHistoryOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeHistoryOnDesktop);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages]);

  useEffect(() => {
    const previewUrls = [
      ...selectedImages.map((item) => item.previewUrl),
      ...selectedAudios.map((item) => item.previewUrl),
    ];
    return () => {
      previewUrls.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
    };
  }, [selectedImages, selectedAudios]);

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
          setPremiumStatusError(true);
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

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!modelPickerRef.current?.contains(event.target as Node)) {
        setModelMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;
    const remaining = MAX_CHAT_IMAGE_COUNT - selectedImages.length;
    if (remaining <= 0) {
      setSendError(`You can attach up to ${MAX_CHAT_IMAGE_COUNT} images.`);
      return;
    }
    const accepted: SelectedChatImage[] = [];
    for (const file of files.slice(0, remaining)) {
      if (!isChatImageMimeType(file.type)) {
        setSendError(t("chatImageUnsupported"));
        continue;
      }
      if (file.size > MAX_CHAT_IMAGE_BYTES) {
        setSendError(t("chatImageTooLarge"));
        continue;
      }
      accepted.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    if (accepted.length > 0) setSelectedImages((current) => [...current, ...accepted]);
    if (accepted.length > 0) setSendError(null);
  }

  function handleAudioSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;
    const remaining = MAX_CHAT_AUDIO_COUNT - selectedAudios.length;
    if (remaining <= 0) {
      setSendError(`You can attach up to ${MAX_CHAT_AUDIO_COUNT} audio files.`);
      return;
    }
    const accepted: SelectedChatAudio[] = [];
    for (const file of files.slice(0, remaining)) {
      if (!isChatAudioMimeType(file.type)) {
        setSendError("Choose an MP3, WAV, M4A, AAC, or OGG audio file.");
        continue;
      }
      if (file.size > MAX_CHAT_AUDIO_BYTES) {
        setSendError("The audio file must be 10 MB or smaller.");
        continue;
      }
      accepted.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    if (accepted.length > 0) setSelectedAudios((current) => [...current, ...accepted]);
    if (accepted.length > 0) setSendError(null);
  }

  const handleSend = async () => {
    const hasAttachments = selectedImages.length > 0 || selectedAudios.length > 0;
    const prompt = input.trim() || (hasAttachments
      ? (selectedAudios.length > 0 ? "Listen to the attached audio and explain it." : t("chatImageOnlyPrompt"))
      : "");
    if (!prompt || isStreaming || pendingSendRef.current) return;
    if (mode === "uncensored" && isPremium !== true) {
      setMode("safe");
      setSendError(t("premiumCheckError"));
      return;
    }
    if (prompt.length > MAX_CHAT_USER_MESSAGE_CHARS) {
      setSendError(t("chatPromptTooLong"));
      return;
    }

    pendingSendRef.current = true;
    let imageDataUrl: string | undefined;
    let image: ChatImagePayload | undefined;
    const images: ChatImagePayload[] = [];
    const audio: ChatAudioPayload[] = [];
    try {
      for (const attachment of selectedImages) {
        const dataUrl = await readImageAsDataUrl(attachment.file);
        const parsed = parseChatImageDataUrl(dataUrl);
        if (!parsed) throw new Error("Invalid image data.");
        images.push(parsed);
      }
      for (const attachment of selectedAudios) {
        const dataUrl = await readFileAsDataUrl(attachment.file);
        const parsed = parseChatFileDataUrl(dataUrl);
        if (!parsed || !isChatAudioMimeType(parsed.mimeType)) throw new Error("Invalid audio data.");
        audio.push({ mimeType: parsed.mimeType, data: parsed.data, name: attachment.file.name });
      }
      if (images.length === 0) {
        const previousImage = [...(activeChat?.messages ?? [])]
          .reverse()
          .find((message) => message.role === "user" && message.imageDataUrl)
          ?.imageDataUrl;
        const previous = previousImage ? parseChatImageDataUrl(previousImage) : null;
        if (previous) {
          image = previous;
        }
      } else {
        imageDataUrl = await readImageAsDataUrl(selectedImages[0].file);
        image = images[0];
      }
    } catch {
      setSendError(t("chatImageReadError"));
      pendingSendRef.current = false;
      return;
    }

    const previousMessages = activeChat?.messages ?? [];
    const messages = buildChatContext(previousMessages, prompt);
    setSendError(null);
    let chatId = activeChatId;
    if (!chatId) {
      chatId = createChat();
      setActiveChat(chatId);
    }
    const userMsg: Message = {
      id: Math.random().toString(36).substring(2),
      role: "user",
      content: prompt,
      createdAt: new Date().toISOString(),
      ...(imageDataUrl ? { imageDataUrl } : {}),
    };
    addMessage(chatId, userMsg);
    setInput("");
    setSelectedImages([]);
    setSelectedAudios([]);
    setIsStreaming(true);

    const assistantMsg: Message = { id: Math.random().toString(36).substring(2), role: "assistant", content: "", createdAt: new Date().toISOString() };
    addMessage(chatId, assistantMsg);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          messages,
          ...(image ? { image } : {}),
          ...(images.length > 0 ? { images } : {}),
          ...(audio.length > 0 ? { audio } : {}),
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
      pendingSendRef.current = false;
    }
  };

  const filteredChats = chats.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()));
  const favoriteChats = filteredChats.filter((c) => c.favorite);
  const regularChats = filteredChats.filter((c) => !c.favorite);
  const selectChat = (chatId: string) => {
    setActiveChat(chatId);
    setChatHistoryOpen(false);
  };

  return (
    <div className="relative flex h-[calc(100dvh-8rem)] min-w-0 gap-4">
      {chatHistoryOpen && (
        <button
          type="button"
          aria-label={t("closeMenu")}
          className="fixed inset-0 z-[55] bg-black/70 md:hidden"
          onClick={() => setChatHistoryOpen(false)}
        />
      )}
      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-[60] flex h-[100dvh] w-72 max-w-[85vw] shrink-0 -translate-x-full flex-col overflow-hidden rounded-r-xl border border-white/10 bg-black/95 backdrop-blur-xl transition-transform duration-300 md:static md:z-auto md:h-auto md:max-w-none md:translate-x-0 md:rounded-xl md:bg-white/5",
          chatHistoryOpen && "translate-x-0"
        )}
      >
        <div className="flex items-center gap-2 border-b border-white/10 p-3">
          <Button
            onClick={() => {
              createChat();
              setChatHistoryOpen(false);
            }}
            className="min-w-0 flex-1"
          >
            <Plus className="mr-2 h-4 w-4" /> {t("newChat")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("closeMenu")}
            className="shrink-0 md:hidden"
            onClick={() => setChatHistoryOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-3 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input placeholder={t("searchChats")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-3">
          {favoriteChats.length > 0 && (
            <div>
              <div className="px-2 py-1 text-xs font-semibold text-white/40 uppercase">{t("favorites")}</div>
              {favoriteChats.map((chat) => (
                <ChatItem key={chat.id} chat={chat} active={chat.id === activeChatId} onSelect={() => selectChat(chat.id)} onDelete={() => deleteChat(chat.id)} onToggleFav={() => toggleFavorite(chat.id)} onRename={(title: string) => renameChat(chat.id, title)} renamingId={renamingId} setRenamingId={setRenamingId} renameValue={renameValue} setRenameValue={setRenameValue} />
              ))}
            </div>
          )}
          {regularChats.length > 0 && (
            <div>
              <div className="px-2 py-1 text-xs font-semibold text-white/40 uppercase">{t("recent")}</div>
              {regularChats.map((chat) => (
                <ChatItem key={chat.id} chat={chat} active={chat.id === activeChatId} onSelect={() => selectChat(chat.id)} onDelete={() => deleteChat(chat.id)} onToggleFav={() => toggleFavorite(chat.id)} onRename={(title: string) => renameChat(chat.id, title)} renamingId={renamingId} setRenamingId={setRenamingId} renameValue={renameValue} setRenameValue={setRenameValue} />
              ))}
            </div>
          )}
          {filteredChats.length === 0 && (
            <div className="text-center text-white/40 text-sm py-8">{t("noChats")}</div>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-3 border-b border-white/10 p-2 md:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("chatHistoryMenu")}
            title={t("chatHistoryMenu")}
            onClick={() => setChatHistoryOpen(true)}
            className="shrink-0"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            {activeChat?.title ?? t("newChat")}
          </span>
        </div>
        {!activeChat || activeChat.messages.length === 0 ? (
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-4 sm:p-8">
            <div className="w-full max-w-md text-center">
              <LogoMark
                size={64}
                className="mx-auto mb-4 h-16 w-16 object-contain drop-shadow-[0_0_18px_rgba(239,68,68,0.45)]"
              />
              <h2 className="text-2xl font-bold mb-2">{t("chatWelcome")}</h2>
              <p className="text-white/60 text-sm mb-6">
                {t("chatWelcomeDescription")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  t("chatExampleRoblox"),
                  t("chatExamplePython"),
                  t("chatExampleWeb"),
                  t("chatExampleDebug"),
                ].map((s) => (
                  <button key={s} onClick={() => setInput(s)} className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-left hover:border-red-500/30 transition-all">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin p-4 sm:p-6 space-y-6">
            {activeChat.messages.map((msg, messageIndex) => {
              const hasPreviousAssistantCode = activeChat.messages
                .slice(0, messageIndex)
                .some(
                  (previousMessage) =>
                    previousMessage.role === "assistant" &&
                    previousMessage.content.includes("```")
                );
              const projectFiles =
                msg.role === "assistant" && !hasPreviousAssistantCode
                  ? extractProjectFiles(msg.content)
                  : [];

              return (
                <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}>
                {msg.role === "assistant" && (
                  <LogoMark
                    size={32}
                    className="h-8 w-8 shrink-0 object-contain"
                  />
                )}
                <div className={cn("max-w-[70%] rounded-2xl px-4 py-3", msg.role === "user" ? "bg-red-600 text-white" : "bg-white/10 text-white")}>
                  {msg.role === "user" && msg.imageDataUrl && (
                    <img
                      src={msg.imageDataUrl}
                      alt={msg.content}
                      className="mb-3 max-h-64 max-w-full rounded-lg object-contain"
                    />
                  )}
                  {editingId === msg.id ? (
                    <div className="space-y-2">
                      <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="w-full bg-black/50 rounded p-2 text-sm" rows={3} />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => { updateMessage(activeChat.id, msg.id, editContent); setEditingId(null); }}><Check className="w-4 h-4" /></Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>{t("cancel")}</Button>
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
                    <>
                      <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-white/10 pt-2">
                        <button
                          aria-label={t("copyAnswer")}
                          onClick={() => navigator.clipboard.writeText(msg.content)}
                          className="rounded p-1 hover:bg-white/10"
                        >
                          <Copy className="h-4 w-4 text-white/60" />
                        </button>
                        <button
                          type="button"
                          aria-label={t("downloadAnswer")}
                          title={t("downloadAnswer")}
                          disabled={!msg.content}
                          onClick={() => {
                            try {
                              const filename =
                                getChatFilename(activeChat.title);
                              const blob = new Blob([msg.content], {
                                type: "text/markdown;charset=utf-8",
                              });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = `${filename}.md`;
                              document.body.append(link);
                              link.click();
                              link.remove();
                              window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                              setDownloadAnswerErrorId(null);
                            } catch {
                              setDownloadAnswerErrorId(msg.id);
                            }
                          }}
                          className="rounded p-1 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Download className="h-4 w-4 text-white/60" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(msg.id);
                            setEditContent(msg.content);
                          }}
                          className="rounded p-1 hover:bg-white/10"
                        >
                          <Edit3 className="h-4 w-4 text-white/60" />
                        </button>
                        {projectFiles.length > 0 && (
                          <button
                            type="button"
                            aria-label={t("downloadProjectZip")}
                            title={t("downloadProjectZip")}
                            onClick={() => {
                              try {
                                const blob = createProjectZip(projectFiles);
                                const url = URL.createObjectURL(blob);
                                const link = document.createElement("a");
                                link.href = url;
                                link.download = `${getChatFilename(activeChat.title)}.zip`;
                                document.body.append(link);
                                link.click();
                                link.remove();
                                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                                setDownloadProjectErrorId(null);
                              } catch {
                                setDownloadProjectErrorId(msg.id);
                              }
                            }}
                            className="flex items-center rounded px-2 py-1 hover:bg-white/10"
                          >
                            <Download className="h-4 w-4 text-red-300" />
                            <span className="ml-1 text-[10px] font-semibold text-red-300">
                              ZIP
                            </span>
                          </button>
                        )}
                      </div>
                      {downloadAnswerErrorId === msg.id && (
                        <p role="alert" className="mt-2 text-xs text-red-300">
                          {t("downloadAnswerError")}
                        </p>
                      )}
                      {downloadProjectErrorId === msg.id && (
                        <p role="alert" className="mt-2 text-xs text-red-300">
                          {t("downloadProjectZipError")}
                        </p>
                      )}
                    </>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">U</div>
                )}
                </motion.div>
              );
            })}
            {isStreaming && (
              <div className="flex gap-3">
                <LogoMark
                  size={32}
                  className="h-8 w-8 shrink-0 object-contain"
                />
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
          <div ref={modelPickerRef} className="relative mb-3">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={modelMenuOpen}
              onClick={() => setModelMenuOpen((open) => !open)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition-colors hover:bg-white/10"
            >
              {mode === "safe" ? t("safeMode") : t("uncensoredMode")}
              <ChevronDown className="h-4 w-4 text-white/50" />
            </button>

            {modelMenuOpen && (
              <div
                role="menu"
                aria-label={t("chooseAiMode")}
                className="absolute bottom-full left-0 z-30 mb-2 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-[#202020] p-2 shadow-2xl"
              >
                <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white/45">
                  {t("aiModels")}
                </p>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={mode === "safe"}
                  onClick={() => {
                    setMode("safe");
                    setModelMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-4 rounded-xl px-3 py-3 text-left hover:bg-white/5"
                >
                  <span>
                    <span className="block font-medium text-white">{t("safeMode")}</span>
                    <span className="mt-1 block text-xs text-white/55">
                      {t("safeModeDescription")}
                    </span>
                  </span>
                  {mode === "safe" && <Check className="h-4 w-4 shrink-0 text-blue-400" />}
                </button>

                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={mode === "uncensored"}
                  onClick={async () => {
                    setPremiumStatusLoading(true);
                    setPremiumStatusError(false);
                    try {
                      const response = await fetch("/api/profile", { cache: "no-store" });
                      const data = (await response.json()) as {
                        profile?: { isPremium?: unknown };
                        error?: string;
                      };
                      if (!response.ok || typeof data.profile?.isPremium !== "boolean") {
                        throw new Error(data.error ?? "Impossible de vérifier l’accès Premium.");
                      }
                      setIsPremium(data.profile.isPremium);
                      if (data.profile.isPremium) {
                        setMode("uncensored");
                      } else {
                        setMode("safe");
                        setSendError(t("premiumCheckError"));
                      }
                    } catch {
                      setMode("safe");
                      setPremiumStatusError(true);
                    } finally {
                      setPremiumStatusLoading(false);
                      setModelMenuOpen(false);
                    }
                  }}
                  className="flex w-full items-center justify-between gap-4 rounded-xl px-3 py-3 text-left hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  <span>
                    <span className="flex items-center gap-2 font-medium text-white">
                      {t("uncensoredMode")}
                      {isPremium !== true ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/65">
                          <LockKeyhole className="h-3 w-3" />
                          {t("premium")}
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-200">
                          {t("premium")}
                        </span>
                      )}
                    </span>
                    <span className="mt-1 block text-xs text-white/55">
                      {t("uncensoredModeDescription")}
                    </span>
                  </span>
                  {mode === "uncensored" && (
                    <Check className="h-4 w-4 shrink-0 text-blue-400" />
                  )}
                </button>

                {premiumStatusLoading && (
                  <p className="px-3 py-2 text-xs text-white/45">
                    {t("checkingPremium")}
                  </p>
                )}
                {premiumStatusError && (
                  <p role="alert" className="px-3 py-2 text-xs text-red-300">
                    {t("premiumCheckError")}
                  </p>
                )}
                {isPremium === false && (
                  <div className="mt-2 border-t border-white/10 px-3 pt-3">
                    <Link
                      href="/dashboard/premium"
                      onClick={() => setModelMenuOpen(false)}
                      className="text-sm text-blue-300 hover:text-blue-200"
                    >
                      {t("upgradePremium")}
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {sendError && (
            <p role="alert" className="mb-2 text-sm text-red-300">
              {sendError}
            </p>
          )}
          {(selectedImages.length > 0 || selectedAudios.length > 0) && (
            <div className="mb-3 flex flex-wrap gap-2">
              {selectedImages.map((item, index) => (
                <div key={item.previewUrl} className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-2">
                  <img src={item.previewUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <span className="max-w-28 truncate text-xs text-white/70">{item.file.name}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t("chatRemoveImage")}
                    onClick={() => setSelectedImages((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {selectedAudios.map((item, index) => (
                <div key={item.previewUrl} className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-2">
                  <Music className="h-5 w-5 text-blue-300" />
                  <span className="max-w-28 truncate text-xs text-white/70">{item.file.name}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove audio"
                    onClick={() => setSelectedAudios((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="hidden"
              onChange={handleImageSelection}
            />
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/mp4,audio/aac,audio/ogg,.mp3,.wav,.m4a,.aac,.ogg"
              multiple
              className="hidden"
              onChange={handleAudioSelection}
            />
            <Button
              type="button"
              variant="outline"
              className="shrink-0"
              aria-label={t("chatAttachImage")}
              title={t("chatAttachImage")}
              disabled={isStreaming}
              onClick={() => imageInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="shrink-0"
              aria-label="Attach audio"
              title="Attach audio"
              disabled={isStreaming}
              onClick={() => audioInputRef.current?.click()}
            >
              <Music className="h-4 w-4" />
            </Button>
            <Input
              value={input}
              maxLength={MAX_CHAT_USER_MESSAGE_CHARS}
              onChange={(e) => {
                setInput(e.target.value);
                setSendError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder={t("chatInputPlaceholder")}
              className="min-w-0 flex-1"
            />
            <Button
              onClick={handleSend}
              className="shrink-0"
              disabled={(!input.trim() && selectedImages.length === 0 && selectedAudios.length === 0) || isStreaming}
              aria-label={t("sendMessage")}
            >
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