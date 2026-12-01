"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bell, Globe, Image as ImageIcon, Moon, Shield, Sun, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RobloxPluginSettings } from "@/components/dashboard/roblox-plugin-settings";
import { useTheme } from "@/store/use-theme";
import { useDashboardLanguage } from "@/components/providers/dashboard-language-provider";
import {
  getDashboardLanguage,
  translateDashboard,
  type DashboardLanguage,
} from "@/lib/dashboard-translations";

type Settings = {
  language: DashboardLanguage;
  theme: "dark" | "light";
  emailNotif: boolean;
  pushNotif: boolean;
  hasBackground: boolean;
};

export default function SettingsPage() {
  const setTheme = useTheme((state) => state.setTheme);
  const { language, setLanguage } = useDashboardLanguage();
  const t = (key: Parameters<typeof translateDashboard>[1]) =>
    translateDashboard(language, key);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [savedSettings, setSavedSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [languageSaving, setLanguageSaving] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [backgroundWorking, setBackgroundWorking] = useState(false);
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  const [backgroundNotice, setBackgroundNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const response = await fetch("/api/settings", { cache: "no-store" });
        const data = (await response.json()) as {
          settings?: Settings;
          isPremium?: boolean;
          error?: unknown;
        };
        if (!response.ok || !data.settings) {
          throw new Error(
            getErrorMessage(data.error, "Unable to load settings.")
          );
        }
        if (active) {
          setSettings(data.settings);
          setSavedSettings(data.settings);
          setTheme(data.settings.theme);
          setLanguage(getDashboardLanguage(data.settings.language));
          setIsPremium(data.isPremium === true);
        }
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Something went wrong.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSettings();
    return () => {
      active = false;
    };
  }, [setLanguage, setTheme]);

  function updateSettings<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => (current ? { ...current, [key]: value } : current));
    setError(null);
    setNotice(null);
  }

  async function saveSettings() {
    if (!settings) return;

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await response.json()) as {
        settings?: Settings;
        error?: unknown;
      };
      if (!response.ok || !data.settings) {
        throw new Error(
          getErrorMessage(data.error, t("saveSettingsError"))
        );
      }
      setSettings(data.settings);
      setSavedSettings(data.settings);
      setTheme(data.settings.theme);
      setLanguage(data.settings.language);
      setNotice(t("savedSettings"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("settingsGenericError"));
    } finally {
      setSaving(false);
    }
  }

  async function saveLanguage(nextLanguage: DashboardLanguage) {
    if (!settings || nextLanguage === settings.language || languageSaving) return;

    const previousLanguage = settings.language;
    setSettings((current) => current && { ...current, language: nextLanguage });
    setLanguage(nextLanguage);
    setLanguageSaving(true);
    setError(null);
    setNotice(null);

    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: nextLanguage }),
      });
      const data = (await response.json()) as {
        settings?: Settings;
        error?: unknown;
      };
      const updatedSettings = data.settings;
      if (!response.ok || !updatedSettings) {
        throw new Error(getErrorMessage(data.error, t("saveLanguageError")));
      }

      setSettings((current) =>
        current ? { ...current, language: updatedSettings.language } : current
      );
      setSavedSettings((current) =>
        current ? { ...current, language: updatedSettings.language } : current
      );
      setLanguage(updatedSettings.language);
      setNotice(translateDashboard(updatedSettings.language, "languageSaved"));
    } catch (caught) {
      setSettings((current) => current && { ...current, language: previousLanguage });
      setLanguage(previousLanguage);
      setError(caught instanceof Error ? caught.message : t("settingsGenericError"));
    } finally {
      setLanguageSaving(false);
    }
  }

  async function uploadBackground(file: File) {
    setBackgroundWorking(true);
    setBackgroundError(null);
    setBackgroundNotice(null);

    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/profile/background", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as {
        hasBackground?: boolean;
        error?: unknown;
        warning?: string;
      };
      if (!response.ok || !data.hasBackground) {
        throw new Error(getErrorMessage(data.error, t("backgroundUploadError")));
      }

      setSettings((current) => current && { ...current, hasBackground: true });
      setSavedSettings((current) => current && { ...current, hasBackground: true });
      window.dispatchEvent(new CustomEvent("background-image-updated", { detail: true }));
      setBackgroundNotice(data.warning ?? t("backgroundUpdated"));
    } catch (caught) {
      setBackgroundError(caught instanceof Error ? caught.message : t("backgroundUploadError"));
    } finally {
      setBackgroundWorking(false);
    }
  }

  async function removeBackground() {
    setBackgroundWorking(true);
    setBackgroundError(null);
    setBackgroundNotice(null);

    try {
      const response = await fetch("/api/profile/background", { method: "DELETE" });
      const data = (await response.json()) as {
        hasBackground?: boolean;
        error?: unknown;
        warning?: string;
      };
      if (!response.ok || data.hasBackground !== false) {
        throw new Error(getErrorMessage(data.error, t("backgroundRemoveError")));
      }

      setSettings((current) => current && { ...current, hasBackground: false });
      setSavedSettings((current) => current && { ...current, hasBackground: false });
      window.dispatchEvent(new CustomEvent("background-image-updated", { detail: false }));
      setBackgroundNotice(data.warning ?? t("backgroundRemoved"));
    } catch (caught) {
      setBackgroundError(caught instanceof Error ? caught.message : t("backgroundRemoveError"));
    } finally {
      setBackgroundWorking(false);
    }
  }

  const hasChanges =
    settings !== null &&
    savedSettings !== null &&
    JSON.stringify(settings) !== JSON.stringify(savedSettings);

  return (
    <div className="max-w-3xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="mb-2 text-3xl font-bold">{t("settings")}</h1>
        <p className="text-white/60">{t("settingsDescription")}</p>
      </motion.div>

      {loading ? (
        <p className="text-sm text-white/60">{t("loadingSettings")}</p>
      ) : (
        <>
          <div className="space-y-4">
            <SettingCard
              icon={<Moon className="h-5 w-5" />}
              title={t("theme")}
              desc={t("themeDescription")}
            >
              <Button
                variant="outline"
                disabled={!settings}
                onClick={() => {
                  if (!settings) return;
                  const theme = settings.theme === "dark" ? "light" : "dark";
                  updateSettings("theme", theme);
                  setTheme(theme);
                }}
              >
                {settings?.theme === "dark" ? (
                  <Sun className="mr-2 h-4 w-4" />
                ) : (
                  <Moon className="mr-2 h-4 w-4" />
                )}
                {settings?.theme === "dark" ? t("lightMode") : t("darkMode")}
              </Button>
            </SettingCard>

            <SettingCard
              icon={<ImageIcon className="h-5 w-5" />}
              title={t("backgroundTitle")}
              desc={t("backgroundDescription")}
            >
              <div className="w-full space-y-3 md:max-w-sm">
                {settings?.hasBackground && (
                  <Image
                    src="/api/profile/background"
                    alt={t("backgroundTitle")}
                    width={800}
                    height={450}
                    unoptimized
                    className="max-h-40 w-full rounded-lg object-cover"
                  />
                )}
                {isPremium ? (
                  <>
                    <input
                      ref={backgroundInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={backgroundWorking}
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        event.currentTarget.value = "";
                        if (file) void uploadBackground(file);
                      }}
                    />
                    <Button
                      variant="outline"
                      disabled={backgroundWorking}
                      onClick={() => backgroundInputRef.current?.click()}
                    >
                      {backgroundWorking ? t("backgroundUploading") : t("backgroundUpload")}
                    </Button>
                    <p className="text-xs text-white/50">{t("backgroundFileHint")}</p>
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-white/60">{t("backgroundPremiumRequired")}</p>
                    <Link
                      href="/dashboard/premium"
                      className="inline-flex text-sm font-medium text-red-400 hover:text-red-300"
                    >
                      {t("upgradePremium")}
                    </Link>
                  </div>
                )}
                {settings?.hasBackground && (
                  <Button
                    variant="outline"
                    disabled={backgroundWorking}
                    onClick={() => void removeBackground()}
                  >
                    {backgroundWorking ? t("backgroundRemoving") : t("backgroundRemove")}
                  </Button>
                )}
                {backgroundError && (
                  <p role="alert" className="text-sm text-red-400">
                    {backgroundError}
                  </p>
                )}
                {backgroundNotice && (
                  <p role="status" className="text-sm text-green-400">
                    {backgroundNotice}
                  </p>
                )}
              </div>
            </SettingCard>

            <SettingCard
              icon={<Globe className="h-5 w-5" />}
              title={t("language")}
              desc={t("languageDescription")}
            >
              <select
                value={settings?.language ?? "en"}
                disabled={!settings || languageSaving}
                onChange={(event) => void saveLanguage(getDashboardLanguage(event.target.value))}
                className="rounded-lg border border-white/10 bg-black/50 px-4 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
                <option value="de">Deutsch</option>
                <option value="ar">العربية</option>
              </select>
            </SettingCard>

            <SettingCard
              icon={<Bell className="h-5 w-5" />}
              title={t("notifications")}
              desc={t("notificationsDescription")}
            >
              <div className="space-y-2">
                <Toggle
                  label={t("emailNotifications")}
                  value={settings?.emailNotif ?? false}
                  disabled={!settings}
                  onChange={(value) => updateSettings("emailNotif", value)}
                />
                <Toggle
                  label={t("pushNotifications")}
                  value={settings?.pushNotif ?? false}
                  disabled={!settings}
                  onChange={(value) => updateSettings("pushNotif", value)}
                />
              </div>
            </SettingCard>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button onClick={saveSettings} disabled={!hasChanges || saving || languageSaving || !settings}>
              {saving ? t("saving") : t("saveSettings")}
            </Button>
            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
            {!error && notice && <p role="status" className="text-sm text-green-400">{notice}</p>}
            {!error && !notice && hasChanges && (
              <p className="text-sm text-white/50">{t("unsavedChanges")}</p>
            )}
          </div>
        </>
      )}

      <div className="space-y-4">
        <SettingCard
          icon={<Shield className="h-5 w-5" />}
          title={t("security")}
          desc={t("securityDescription")}
        >
          <Button variant="outline">{t("changePassword")}</Button>
        </SettingCard>

        <SettingCard
          icon={<Trash2 className="h-5 w-5 text-red-500" />}
          title={t("dangerZone")}
          desc={t("dangerZoneDescription")}
        >
          <Button variant="destructive">{t("deleteAccount")}</Button>
        </SettingCard>
      </div>

      <RobloxPluginSettings />
    </div>
  );
}

function getErrorMessage(error: unknown, fallback: string) {
  return typeof error === "string" ? error : fallback;
}

function SettingCard({
  icon,
  title,
  desc,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl md:flex-row md:items-center">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
          {icon}
        </div>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-white/60">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Toggle({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm">{label}</span>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={value}
        disabled={disabled}
        onClick={() => onChange(!value)}
        className={`relative h-6 w-11 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          value ? "bg-red-600" : "bg-white/20"
        }`}
      >
        <span
          className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform ${
            value ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}
