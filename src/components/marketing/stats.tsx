"use client";
import { motion } from "framer-motion";

const stats = [
  { value: "100K+", label: "Active Users" },
  { value: "5M+", label: "Messages Sent" },
  { value: "99.9%", label: "Uptime" },
  { value: "24/7", label: "Support" },
];

export function StatsSection() {
  return (
    <section className="py-20 px-6 border-y border-white/10 bg-gradient-to-b from-black via-red-950/5 to-black">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-bold bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent mb-2">
                {stat.value}
              </div>
              <div className="text-sm text-white/50">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}