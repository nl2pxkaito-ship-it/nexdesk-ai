"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, ImagePlus, LockKeyhole, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDashboardLanguage } from "@/components/providers/dashboard-language-provider";
import { translateDashboard } from "@/lib/dashboard-translations";

type ImageMode = "safe" | "uncensored";

export default function ImageGeneratorPage() {
  const { language } = useDashboardLanguage();
  const t = (key: Parameters<typeof translateDashboard>[1]) =>
    translateDashboard(language, key);
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<ImageMode>("safe");
  const [isPremium, setIsPremium] = useState<boolean | null>(null);
  const [premiumStatusLoading, setPremiumStatusLoading] = useState(true);
  const [premiumStatusError, setPremiumStatusError] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAccess() {
      try {
        const response = await fetch("/api/profile", { cache: "no-store" });
        const data = (await response.json()) as {
          profile?: { isPremium?: unknown };
        };
        if (!response.ok || typeof data.profile?.isPremium !== "boolean") {
          throw new Error("Premium status unavailable");
        }
        if (active) setIsPremium(data.profile.isPremium);
      } catch {
        if (active) setPremiumStatusError(true);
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
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  async function generateImage() {
    const trimmedPrompt = prompt.trim();
    if (trimmedPrompt.length < 3) {
      setError(t("imagePromptTooShort"));
      return;
    }
    if (trimmedPrompt.length > 1200) {
      setError(t("imagePromptTooLong"));
      return;
    }
    if (mode === "uncensored" && isPremium !== true) {
      setError(t("imagePremiumRequired"));
      return;
    }

    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch("/api/image-gen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmedPrompt, mode }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: unknown };
        if (response.status === 403) throw new Error(t("imagePremiumRequired"));
        if (response.status === 429) throw new Error(t("imageQuotaReached"));
        if (response.status === 503 && typeof data.error === "string" && data.error.includes("model")) {
          throw new Error(t("imageUnavailable"));
        }
        if (response.status === 422) throw new Error(t("imageGenerationFailed"));
        throw new Error(
          typeof data.error === "string" ? data.error : t("imageGenerationFailed")
        );
      }

      const image = await response.blob();
      if (!image.type.startsWith("image/")) {
        throw new Error(t("imageGenerationFailed"));
      }
      setImageUrl(URL.createObjectURL(image));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("imageGenerationFailed"));
    } finally {
      setIsGenerating(false);
    }
  }

  const canUseUncensored = isPremium === true;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-300">
          <ImagePlus className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-bold">{t("imageGenTitle")}</h1>
        <p className="mt-2 text-white/60">{t("imageGenDescription")}</p>
      </header>

      <section className="space-y-5 rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-6">
        <div>
          <p className="mb-2 text-sm font-medium">{t("chooseAiMode")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={mode === "safe"}
              onClick={() => setMode("safe")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                mode === "safe"
                  ? "border-blue-400/40 bg-blue-400/10"
                  : "border-white/10 bg-black/20 hover:bg-white/5"
              }`}
            >
              <span className="block font-semibold">{t("safeMode")}</span>
              <span className="mt-1 block text-sm text-white/55">{t("safeImageDescription")}</span>
            </button>
            <button
              type="button"
              aria-pressed={mode === "uncensored"}
              onClick={async () => {
                setPremiumStatusLoading(true);
                setPremiumStatusError(false);
                try {
                  const response = await fetch("/api/profile", { cache: "no-store" });
                  const data = (await response.json()) as {
                    profile?: { isPremium?: unknown };
                  };
                  if (!response.ok || typeof data.profile?.isPremium !== "boolean") {
                    throw new Error("Premium status unavailable");
                  }
                  setIsPremium(data.profile.isPremium);
                  setMode(data.profile.isPremium ? "uncensored" : "safe");
                  if (!data.profile.isPremium) setError(t("imagePremiumRequired"));
                } catch {
                  setMode("safe");
                  setPremiumStatusError(true);
                } finally {
                  setPremiumStatusLoading(false);
                }
              }}
              className={`rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                mode === "uncensored"
                  ? "border-amber-400/40 bg-amber-400/10"
                  : "border-white/10 bg-black/20 hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-2 font-semibold">
                {t("uncensoredMode")}
                {!canUseUncensored && <LockKeyhole className="h-4 w-4 text-amber-300" />}
                <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-200">
                  {t("premium")}
                </span>
              </span>
              <span className="mt-1 block text-sm text-white/55">
                {t("uncensoredImageDescription")}
              </span>
            </button>
          </div>
          {premiumStatusLoading && (
            <p className="mt-2 text-xs text-white/50">{t("checkingImagePremium")}</p>
          )}
          {premiumStatusError && (
            <p role="alert" className="mt-2 text-xs text-amber-200">
              {t("imagePremiumCheckError")}
            </p>
          )}
          {isPremium === false && (
            <Link href="/dashboard/premium" className="mt-2 inline-block text-sm text-blue-300 hover:text-blue-200">
              {t("imagePremiumRequired")}
            </Link>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void generateImage();
          }}
          className="space-y-3"
        >
          <label htmlFor="image-prompt" className="block text-sm font-medium">
            {t("imagePromptLabel")}
          </label>
          <textarea
            id="image-prompt"
            value={prompt}
            onChange={(event) => {
              setPrompt(event.target.value);
              setError(null);
            }}
            maxLength={1200}
            rows={5}
            placeholder={t("imagePromptPlaceholder")}
            className="w-full resize-y rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-white placeholder:text-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-white/40">
              {prompt.length.toLocaleString(language)} / 1,200
            </p>
            <Button
              type="submit"
              disabled={
                isGenerating ||
                prompt.trim().length < 3 ||
                (mode === "uncensored" && !canUseUncensored)
              }
            >
              {isGenerating ? (
                <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
              ) : (
                <ImagePlus className="mr-2 h-4 w-4" />
              )}
              {isGenerating ? t("generatingImage") : t("generateImage")}
            </Button>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-white/45">{t("imageProviderNotice")}</p>
            <p className="text-xs text-white/45">{t("imageNoAppLimit")}</p>
          </div>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        </form>
      </section>

      {imageUrl && (
        <section
          className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">{t("imageGenTitle")}</h2>
            <Button asChild variant="outline">
              <a href={imageUrl} download="nexdesk-generated-image.png">
                <Download className="mr-2 h-4 w-4" />
                {t("downloadImage")}
              </a>
            </Button>
          </div>
          <img
            src={imageUrl}
            alt={prompt}
            className="mx-auto h-auto max-h-[70vh] w-auto max-w-full rounded-xl object-contain"
          />
        </section>
      )}
    </div>
  );
}
