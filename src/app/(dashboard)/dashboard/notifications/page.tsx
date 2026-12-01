"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDashboardLanguage } from "@/components/providers/dashboard-language-provider";
import { translateDashboard } from "@/lib/dashboard-translations";

interface AppNotification {
  id: string;
  title: string;
  content: string | null;
  read: boolean;
  type: string;
  createdAt: string;
}

export default function NotificationsPage() {
  const { language } = useDashboardLanguage();
  const t = useCallback(
    (key: Parameters<typeof translateDashboard>[1]) =>
      translateDashboard(language, key),
    [language]
  );
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/notifications", { cache: "no-store" });
      if (!response.ok) throw new Error(t("notificationsLoadError"));
      const data = (await response.json()) as {
        notifications: AppNotification[];
      };
      setNotifications(data.notifications);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : t("notificationsLoadError")
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  async function markAllRead() {
    setWorking(true);
    setError(null);
    try {
      const response = await fetch("/api/notifications", { method: "PATCH" });
      if (!response.ok) throw new Error(t("notificationsReadError"));
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, read: true }))
      );
      window.dispatchEvent(new Event("notifications:updated"));
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : t("notificationsReadError")
      );
    } finally {
      setWorking(false);
    }
  }

  const hasUnread = notifications.some((notification) => !notification.read);

  return (
    <div className="max-w-3xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-4"
      >
        <div>
          <h1 className="mb-2 text-3xl font-bold">{t("notifications")}</h1>
          <p className="text-white/60">{t("notificationsPageDescription")}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => void markAllRead()}
          disabled={working || !hasUnread}
        >
          <Check className="mr-2 h-4 w-4" />
          {t("markAllNotificationsRead")}
        </Button>
      </motion.div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
        >
          {error}
        </p>
      )}

      <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
        {loading ? (
          <p className="p-6 text-sm text-white/50">{t("loadingNotifications")}</p>
        ) : notifications.length === 0 ? (
          <p className="p-6 text-sm text-white/50">{t("noNotifications")}</p>
        ) : (
          notifications.map((notification, index) => (
            <motion.article
              key={notification.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-start gap-4 p-4 transition-colors hover:bg-white/5 ${
                notification.read ? "" : "bg-red-500/5"
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
                <Bell className="h-5 w-5 text-red-500" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-medium">{notification.title}</h2>
                  {!notification.read && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-red-500"
                    />
                  )}
                </div>
                {notification.content && (
                  <p className="text-sm text-white/60">{notification.content}</p>
                )}
                <time
                  dateTime={notification.createdAt}
                  className="mt-1 block text-xs text-white/40"
                >
                  {new Date(notification.createdAt).toLocaleString(language)}
                </time>
              </div>
            </motion.article>
          ))
        )}
      </div>
    </div>
  );
}
