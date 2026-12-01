"use client";
import { motion } from "framer-motion";
import { Clock, MessageSquare, Image, Code2 } from "lucide-react";

const history = [
  { id: "1", action: "Generated image", detail: "Futuristic gaming logo", icon: Image, time: "2 min ago" },
  { id: "2", action: "Chat conversation", detail: "Helped debug Lua script", icon: MessageSquare, time: "15 min ago" },
  { id: "3", action: "Generated Lua", detail: "DataStore optimization", icon: Code2, time: "1 hour ago" },
  { id: "4", action: "Updated profile", detail: "Changed avatar", icon: Clock, time: "3 hours ago" },
  { id: "5", action: "Created project", detail: "New Roblox tycoon", icon: Code2, time: "Yesterday" },
  { id: "6", action: "Generated image", detail: "YouTube thumbnail", icon: Image, time: "2 days ago" },
];

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">History</h1>
        <p className="text-white/60">Your recent activity across all tools.</p>
      </motion.div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
        <div className="space-y-3">
          {history.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center gap-4 p-4 rounded-lg hover:bg-white/5 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium">{item.action}</div>
                <div className="text-sm text-white/60 truncate">{item.detail}</div>
              </div>
              <div className="text-sm text-white/40 whitespace-nowrap">{item.time}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}