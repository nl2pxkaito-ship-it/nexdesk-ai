"use client";
import { motion } from "framer-motion";
import { MessageSquare, Code2, Zap, Shield, Globe, Crown } from "lucide-react";

const features = [
  { icon: MessageSquare, title: "AI Chat", desc: "Generate complete code in Lua, Python, JavaScript, HTML, C++, and more, with explanations and copyable code blocks." },
  { icon: Code2, title: "Complete projects", desc: "Get full file contents, filenames, dependencies, and clear instructions for where to put and how to run your code." },
  { icon: Crown, title: "Premium AI modes", desc: "Choose NexDeskAI Safe or unlock more direct responses with NexDeskAI Uncensored. Safety protections remain active." },
  { icon: Zap, title: "Lightning Fast", desc: "Built on Next.js 15 with edge caching and streaming for instant responses." },
  { icon: Shield, title: "Secure by Design", desc: "Enterprise-grade security with NextAuth, JWT, and encrypted data storage." },
  { icon: Globe, title: "Works Everywhere", desc: "Fully responsive design that works perfectly on desktop, tablet, and mobile." },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-6 relative">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-red-500/30 bg-red-500/10 text-red-400 text-sm mb-4">
            Features
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Everything you need to{" "}
            <span className="text-gradient">build faster</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            A coding assistant for complete projects, clear explanations, and code you can copy and use.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:border-red-500/30 transition-all overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-red-500/0 group-hover:from-red-500/10 group-hover:to-transparent transition-all" />
              <div className="relative">
                <div className="w-12 h-12 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}