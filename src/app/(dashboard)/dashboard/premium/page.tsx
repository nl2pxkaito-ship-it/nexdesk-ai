import { redirect } from "next/navigation";
import Link from "next/link";
import { Check, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SUPPORT_EMAIL } from "@/lib/constants";
import { getCurrentUser } from "@/lib/current-user";
import { getDashboardLanguage, translateDashboard } from "@/lib/dashboard-translations";
import { prisma } from "@/lib/prisma";

const benefitKeys = [
  "uncensoredBenefit",
  "robloxPluginBenefit",
  "robloxContentBenefit",
  "lifetimeBenefit",
] as const;

export default async function PremiumPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fdashboard%2Fpremium");

  const settings = await prisma.settings.findUnique({
    where: { userId: user.id },
    select: { language: true },
  });
  const language = getDashboardLanguage(settings?.language);
  const t = (key: Parameters<typeof translateDashboard>[1]) =>
    translateDashboard(language, key);
  const paymentLink = `mailto:${SUPPORT_EMAIL}?subject=Demande%20Premium%20NexDesk%20AI&body=Bonjour%2C%20je%20souhaite%20activer%20Premium.%20Mon%20compte%20NexDesk%20est%20%3A%20${encodeURIComponent(user.email ?? "")}`;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-300">
          <Crown className="h-7 w-7" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-widest text-amber-300">{t("premiumLabel")}</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t("lifetimeAfterPayments")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-white/60">
          {t("paymentSummary")}
        </p>
      </header>

      {user.isPremium ? (
        <section className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-6 text-center">
          <p className="font-semibold text-amber-200">
            {user.isAdmin ? t("adminAccessActive") : t("premiumAccessActive")}
          </p>
          {!user.isAdmin && <p className="mt-1 text-sm text-white/60">{t("lifetimeAccess")}</p>}
        </section>
      ) : (
        <section className="grid gap-8 rounded-2xl border border-white/10 bg-white/5 p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <h2 className="text-xl font-semibold">{t("premiumBenefits")}</h2>
            <ul className="mt-5 space-y-4">
              {benefitKeys.map((key) => (
                <li key={key} className="flex gap-3 text-sm text-white/75">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-5">
            <p className="text-sm text-white/50">{t("manualPayment")}</p>
            <p className="mt-2 text-3xl font-bold">1 € <span className="text-base font-normal text-white/50">{t("perMonth")}</span></p>
            <p className="mt-1 text-sm text-white/60">{t("sixMonthsTotal")}</p>
            <ol className="mt-5 list-inside list-decimal space-y-2 text-sm text-white/70">
              <li>{t("paymentStepOne")}</li>
              <li>{t("paymentStepTwo")}</li>
              <li>{t("paymentStepThree")}</li>
            </ol>
            <Link href={paymentLink} className="mt-6 block">
              <Button className="w-full"><Crown className="mr-2 h-4 w-4" /> {t("requestPremium")}</Button>
            </Link>
            <p className="mt-3 text-center text-xs text-white/40">{SUPPORT_EMAIL}</p>
          </div>
        </section>
      )}
    </div>
  );
}
