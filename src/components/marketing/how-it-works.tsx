"use client";
import { motion } from "framer-motion";
import { UserPlus, Settings, Rocket } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Create Account", desc: "Sign up in seconds with Google, GitHub, Discord, or email." },
  { icon: Settings, title: "Configure", desc: "Customize your workspace, choose your AI models, set preferences." },
  { icon: Rocket, title: "Build & Create", desc: "Start chatting, generating images, and writing code instantly." },
];

export function HowItWorksSection() {
  return (
    <section className="py-24 px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-red-500/30 bg-red-500/10 text-red-400 text-sm mb-4">
            How It Works
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Get started in <span className="text-gradient">3 steps</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          <div className="hidden md:block absolute top-24 left-1/6 right-1/6 h-px bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="relative text-center"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center mb-6 shadow-lg shadow-red-500/30 relative z-10">
                <step.icon className="w-7 h-7 text-white" />
              </div>
              <div className="text-xs text-red-500 font-semibold mb-2">STEP {i + 1}</div>
              <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
              <p className="text-white/60 text-sm">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}