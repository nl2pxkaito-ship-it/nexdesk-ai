"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, Globe, Moon, Shield, Sun, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RobloxPluginSettings } from "@/components/dashboard/roblox-plugin-settings";
import { useTheme } from "@/store/use-theme";

type Settings = {
  language: "en" | "fr" | "es" | "de";
  theme: "dark" | "light";
  emailNotif: boolean;
  pushNotif: boolean;
};

export default function SettingsPage() {
  const setTheme = useTheme((state) => state.setTheme);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [savedSettings, setSavedSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const response = await fetch("/api/settings", { cache: "no-store" });
        const data = (await response.json()) as {
          settings?: Settings;
          error?: unknown;
        };
        if (!response.ok || !data.settings) {
          throw new Error(
            getErrorMessage(data.error, "Impossible de charger les paramètres.")
          );
        }
        if (active) {
          setSettings(data.settings);
          setSavedSettings(data.settings);
          setTheme(data.settings.theme);
        }
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSettings();
    return () => {
      active = false;
    };
  }, [setTheme]);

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
          getErrorMessage(data.error, "Impossible d’enregistrer les paramètres.")
        );
      }
      setSettings(data.settings);
      setSavedSettings(data.settings);
      setTheme(data.settings.theme);
      setNotice("Paramètres enregistrés.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  const hasChanges =
    settings !== null &&
    savedSettings !== null &&
    JSON.stringify(settings) !== JSON.stringify(savedSettings);

  return (
    <div className="max-w-3xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="mb-2 text-3xl font-bold">Settings</h1>
        <p className="text-white/60">Customize your NexDesk experience.</p>
      </motion.div>

      {loading ? (
        <p className="text-sm text-white/60">Chargement des paramètres…</p>
      ) : (
        <>
          <div className="space-y-4">
            <SettingCard
              icon={<Moon className="h-5 w-5" />}
              title="Theme"
              desc="Toggle between dark and light mode"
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
                {settings?.theme === "dark" ? "Light Mode" : "Dark Mode"}
              </Button>
            </SettingCard>

            <SettingCard
              icon={<Globe className="h-5 w-5" />}
              title="Language"
              desc="Choose your preferred language"
            >
              <select
                value={settings?.language ?? "en"}
                disabled={!settings}
                onChange={(event) =>
                  updateSettings("language", event.target.value as Settings["language"])
                }
                className="rounded-lg border border-white/10 bg-black/50 px-4 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
                <option value="de">Deutsch</option>
              </select>
            </SettingCard>

            <SettingCard
              icon={<Bell className="h-5 w-5" />}
              title="Notifications"
              desc="Manage your notification preferences"
            >
              <div className="space-y-2">
                <Toggle
                  label="Email notifications"
                  value={settings?.emailNotif ?? false}
                  disabled={!settings}
                  onChange={(value) => updateSettings("emailNotif", value)}
                />
                <Toggle
                  label="Push notifications"
                  value={settings?.pushNotif ?? false}
                  disabled={!settings}
                  onChange={(value) => updateSettings("pushNotif", value)}
                />
              </div>
            </SettingCard>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button onClick={saveSettings} disabled={!hasChanges || saving || !settings}>
              {saving ? "Enregistrement…" : "Enregistrer les paramètres"}
            </Button>
            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
            {!error && notice && <p role="status" className="text-sm text-green-400">{notice}</p>}
            {!error && !notice && hasChanges && (
              <p className="text-sm text-white/50">Modifications non enregistrées</p>
            )}
          </div>
        </>
      )}

      <div className="space-y-4">
        <SettingCard
          icon={<Shield className="h-5 w-5" />}
          title="Security"
          desc="Manage your password and 2FA"
        >
          <Button variant="outline">Change Password</Button>
        </SettingCard>

        <SettingCard
          icon={<Trash2 className="h-5 w-5 text-red-500" />}
          title="Danger Zone"
          desc="Permanently delete your account"
        >
          <Button variant="destructive">Delete Account</Button>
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
