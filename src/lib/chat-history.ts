import {
  MAX_CHAT_ASSISTANT_MESSAGE_CHARS,
  MAX_CHAT_CONTEXT_MESSAGES,
  MAX_CHAT_HISTORY_CHARS,
  MAX_CHAT_USER_MESSAGE_CHARS,
} from "@/lib/chat-limits";

export type ApiChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export function buildChatContext(history: readonly unknown[], currentPrompt: string) {
  const context: ApiChatMessage[] = [];
  let contextLength = currentPrompt.length;

  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (context.length >= MAX_CHAT_CONTEXT_MESSAGES - 1) break;

    const message = history[index];
    if (!message || typeof message !== "object" || !("role" in message) || !("content" in message)) {
      continue;
    }

    const { role, content } = message;
    if (
      (role !== "user" && role !== "assistant") ||
      typeof content !== "string"
    ) {
      continue;
    }

    const trimmedContent = content.trim();
    const messageLimit =
      role === "user"
        ? MAX_CHAT_USER_MESSAGE_CHARS
        : MAX_CHAT_ASSISTANT_MESSAGE_CHARS;
    if (
      !trimmedContent ||
      (role === "assistant" && /^Erreur\s*:/i.test(trimmedContent)) ||
      trimmedContent.length > messageLimit ||
      contextLength + trimmedContent.length > MAX_CHAT_HISTORY_CHARS
    ) {
      continue;
    }

    context.unshift({ role, content: trimmedContent });
    contextLength += trimmedContent.length;
  }

  while (context[0]?.role === "assistant") context.shift();
  return [...context, { role: "user", content: currentPrompt }];
}
