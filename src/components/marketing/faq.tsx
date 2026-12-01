"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  { q: "What is NexDesk AI?", a: "NexDesk AI is an all-in-one AI workspace that combines chat, image generation, and specialized code generation (including Roblox Lua) in a beautiful, unified interface." },
  { q: "Is there a free plan?", a: "Yes! Our free plan includes 100 messages per day and 10 image generations. No credit card required to get started." },
  { q: "What AI models do you use?", a: "We use state-of-the-art models from OpenAI, Anthropic, and Stability AI, with continuous updates to provide the best results." },
  { q: "Can I use NexDesk for commercial projects?", a: "Absolutely. All content generated on Pro and Enterprise plans is yours to use commercially without restrictions." },
  { q: "How does the Lua generator work?", a: "Our specialized AI understands Roblox Studio APIs and can generate, optimize, debug, and explain Lua scripts for any use case." },
  { q: "Is my data secure?", a: "Yes. We use enterprise-grade encryption, NextAuth for authentication, and never train our models on your private data." },
];

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 px-6">
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-red-500/30 bg-red-500/10 text-red-400 text-sm mb-4">
            FAQ
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Frequently asked <span className="text-gradient">questions</span>
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={faq.q}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-white/5 transition-colors"
              >
                <span className="font-medium">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-white/60 transition-transform ${open === i ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 text-white/60 text-sm leading-relaxed">{faq.a}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}