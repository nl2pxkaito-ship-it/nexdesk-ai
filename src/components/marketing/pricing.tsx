"use client";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SUPPORT_EMAIL } from "@/lib/constants";

const plans = [
  {
    name: "Free",
    price: "0 €",
    period: "gratuit",
    desc: "Perfect for getting started",
    features: ["AI chat", "Code generation in multiple languages", "Copyable code and setup explanations", "Community support"],
    cta: "Get Started",
    href: "/register",
    popular: false,
  },
  {
    name: "Premium",
    price: "1 €",
    period: "/mois pendant 6 mois · 6 € au total, puis à vie",
    desc: "Plugin Roblox Studio et accès Premium à vie",
    features: ["Plugin Roblox Studio", "Mode NexDeskAI Uncensored plus direct", "1 € par mois pendant 6 mois (6 € au total)", "Accès à vie après validation des 6 paiements"],
    cta: "Demander Premium",
    href: `mailto:${SUPPORT_EMAIL}?subject=Demande%20Premium%20NexDesk%20AI`,
    popular: true,
  },
  {
    name: "Enterprise",
    price: "$99",
    period: "/month",
    desc: "For teams & organizations",
    features: ["Everything in Premium", "Unlimited everything", "Team collaboration", "SSO & SAML", "Dedicated support", "Custom integrations", "SLA guarantee"],
    cta: "Contact Sales",
    href: `mailto:${SUPPORT_EMAIL}?subject=Demande%20Entreprise%20NexDesk%20AI`,
    popular: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-24 px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-red-500/30 bg-red-500/10 text-red-400 text-sm mb-4">
            Pricing
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Simple, <span className="text-gradient">transparent</span> pricing
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Premium est attribué manuellement après contact et validation du paiement.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative rounded-2xl border p-8 backdrop-blur-xl ${
                plan.popular
                  ? "border-red-500/50 bg-gradient-to-b from-red-500/10 to-transparent shadow-2xl shadow-red-500/20"
                  : "border-white/10 bg-white/5"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-red-600 text-white text-xs font-semibold">
                  MOST POPULAR
                </div>
              )}
              <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
              <div className="mb-2 flex flex-wrap items-baseline gap-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-white/50 text-sm">{plan.period}</span>
              </div>
              <p className="text-white/60 text-sm mb-6">{plan.desc}</p>
              <Link href={plan.href} className="block mb-6">
                <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                  {plan.cta}
                </Button>
              </Link>
              <ul className="space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <span className="text-white/80">{f}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}