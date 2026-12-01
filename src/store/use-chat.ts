import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  favorite: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  imageDataUrl?: string;
}

interface ChatState {
  chats: Chat[];
  activeChatId: string | null;
  setActiveChat: (id: string | null) => void;
  createChat: () => string;
  deleteChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  toggleFavorite: (id: string) => void;
  addMessage: (chatId: string, message: Message) => void;
  updateMessage: (chatId: string, messageId: string, content: string) => void;
  getActiveChat: () => Chat | null;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      chats: [],
      activeChatId: null,
      setActiveChat: (id) => set({ activeChatId: id }),
      createChat: () => {
        const id = Math.random().toString(36).substring(2, 15);
        const newChat: Chat = {
          id,
          title: "New Chat",
          messages: [],
          favorite: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          chats: [newChat, ...state.chats],
          activeChatId: id,
        }));
        return id;
      },
      deleteChat: (id) =>
        set((state) => ({
          chats: state.chats.filter((c) => c.id !== id),
          activeChatId: state.activeChatId === id ? null : state.activeChatId,
        })),
      renameChat: (id, title) =>
        set((state) => ({
          chats: state.chats.map((c) => (c.id === id ? { ...c, title } : c)),
        })),
      toggleFavorite: (id) =>
        set((state) => ({
          chats: state.chats.map((c) =>
            c.id === id ? { ...c, favorite: !c.favorite } : c
          ),
        })),
      addMessage: (chatId, message) =>
        set((state) => ({
          chats: state.chats.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  messages: [...c.messages, message],
                  title:
                    c.messages.length === 0 && message.role === "user"
                      ? message.content.slice(0, 30)
                      : c.title,
                }
              : c
          ),
        })),
      updateMessage: (chatId, messageId, content) =>
        set((state) => ({
          chats: state.chats.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, content } : m
                  ),
                }
              : c
          ),
        })),
      getActiveChat: () => {
        const state = get();
        return state.chats.find((c) => c.id === state.activeChatId) ?? null;
      },
    }),
    {
      name: "chat-storage",
      skipHydration: true,
      partialize: (state) => ({
        ...state,
        chats: state.chats.map((chat) => ({
          ...chat,
          messages: chat.messages.map((message) => {
            const persistedMessage = { ...message };
            delete persistedMessage.imageDataUrl;
            return persistedMessage;
          }),
        })),
      }),
    }
  )
);