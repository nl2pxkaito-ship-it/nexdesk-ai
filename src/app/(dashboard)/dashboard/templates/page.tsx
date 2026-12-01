"use client";
import { motion } from "framer-motion";
import { Code2, Image, MessageSquare, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

const templates = [
  { icon: Code2, name: "Roblox Tycoon Starter", category: "Lua", desc: "Complete tycoon template with money system and upgrades" },
  { icon: Code2, name: "Combat System", category: "Lua", desc: "Full combat system with damage, cooldowns, and effects" },
  { icon: Image, name: "Gaming Logo Pack", category: "Image", desc: "10 gaming logo variations with different styles" },
  { icon: MessageSquare, name: "Customer Support Bot", category: "Chat", desc: "Pre-configured support bot with common responses" },
  { icon: Code2, name: "DataStore Manager", category: "Lua", desc: "Robust data persistence with backup and recovery" },
  { icon: Image, name: "YouTube Thumbnail Kit", category: "Image", desc: "Professional thumbnail templates for creators" },
];

export default function DashboardTemplatesPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Templates</h1>
        <p className="text-white/60">Start faster with pre-built templates.</p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((t, i) => (
          <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:border-red-500/30 transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <t.icon className="w-6 h-6 text-red-500" />
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-white/60">{t.category}</span>
            </div>
            <h3 className="font-semibold mb-2">{t.name}</h3>
            <p className="text-sm text-white/60 mb-4">{t.desc}</p>
            <Button variant="outline" size="sm" className="w-full"><Copy className="w-3 h-3 mr-2" /> Use Template</Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}