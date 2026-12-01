"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Camera, Crown, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Profile = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  role: string;
  plan: string;
  isPremium: boolean;
  isAdmin: boolean;
};

export default function ProfilePage() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/profile", { cache: "no-store" });
        const data = (await response.json()) as { profile?: Profile; error?: string };
        if (!response.ok || !data.profile) {
          throw new Error(data.error ?? "Impossible de charger le profil.");
        }
        if (active) {
          setProfile(data.profile);
          setName(data.profile.name ?? "");
        }
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, []);

  async function saveProfile() {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await response.json()) as { profile?: Profile; error?: string };
      if (!response.ok || !data.profile) {
        throw new Error(data.error ?? "Impossible d’enregistrer le profil.");
      }
      setProfile(data.profile);
      setName(data.profile.name ?? "");
      setNotice("Profil enregistré.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadAvatar(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    setNotice(null);

    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as {
        profile?: { image: string | null };
        error?: string;
        warning?: string;
      };
      if (!response.ok || !data.profile) {
        throw new Error(data.error ?? "Impossible d’envoyer la photo.");
      }
      const uploadedImage = data.profile.image;
      setProfile((current) => current && { ...current, image: uploadedImage });
      setNotice(data.warning ?? "Photo de profil mise à jour.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const initials = (profile?.name ?? "U").trim().charAt(0).toUpperCase() || "U";
  const planLabel =
    profile?.isAdmin ? "Admin" : profile?.isPremium ? "Premium à vie" : "Offre gratuite";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="mb-2 text-3xl font-bold">Profil</h1>
        <p className="text-white/60">Gère tes informations et ta photo de profil.</p>
      </header>

      {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-green-500/10 p-3 text-sm text-green-300">{notice}</p>}

      <section className="rounded-2xl border border-white/10 bg-white/5 p-8">
        {loading ? (
          <p className="text-sm text-white/50">Chargement du profil…</p>
        ) : profile ? (
          <>
            <div className="mb-8 flex items-center gap-6">
              <div className="relative">
                {profile.image ? (
                  <Image
                    src={profile.image}
                    alt={`Photo de profil de ${profile.name ?? "l’utilisateur"}`}
                    width={96}
                    height={96}
                    unoptimized
                    className="h-24 w-24 rounded-full border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-red-900 text-3xl font-bold text-white">
                    {initials}
                  </div>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => void uploadAvatar(event.target.files?.[0])}
                />
                <button
                  type="button"
                  aria-label="Importer une photo de profil"
                  disabled={uploading}
                  onClick={() => fileInput.current?.click()}
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-black bg-red-600 disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              <div>
                <h2 className="text-xl font-semibold">{profile.name ?? "Utilisateur"}</h2>
                <p className="text-sm text-white/60">{profile.email ?? "Aucune adresse e-mail"}</p>
                <p className="mt-2 inline-flex items-center gap-1 text-xs text-white/70">
                  {profile.isPremium && <Crown className="h-3.5 w-3.5 text-amber-400" />}
                  {planLabel}
                </p>
                <p className="mt-1 text-xs text-white/40">
                  JPEG, PNG ou WebP · 2 Mo maximum
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="profile-name" className="mb-2 block text-sm font-medium">Nom</label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={60}
                />
              </div>
              <div>
                <label htmlFor="profile-email" className="mb-2 block text-sm font-medium">E-mail</label>
                <Input id="profile-email" value={profile.email ?? ""} readOnly />
              </div>
              <Button onClick={() => void saveProfile()} disabled={saving || name.trim().length < 2}>
                <Save className="mr-2 h-4 w-4" />
                {saving ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </div>
          </>
        ) : null}
      </section>

      {!loading && profile && !profile.isPremium && (
        <section className="flex flex-col gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Découvre Premium</h2>
            <p className="mt-1 text-sm text-white/60">Plugin Roblox Studio et accès à vie après validation.</p>
          </div>
          <Link href="/dashboard/premium">
            <Button variant="outline"><Crown className="mr-2 h-4 w-4" /> Voir Premium</Button>
          </Link>
        </section>
      )}
    </div>
  );
}
