"use client";
import { motion } from "framer-motion";
import { Bell, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const notifications = [
  { id: "1", title: "Welcome to NexDesk AI!", desc: "Get started with your first AI chat", time: "Just now", unread: true },
  { id: "2", title: "New feature available", desc: "Generate complete code in more programming languages", time: "2 hours ago", unread: true },
  { id: "3", title: "Code is ready", desc: "Your AI Chat response is ready to copy and use", time: "5 hours ago", unread: false },
  { id: "4", title: "Weekly summary", desc: "Review your recent AI coding conversations", time: "1 day ago", unread: false },
];

export default function NotificationsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Notifications</h1>
          <p className="text-white/60">Stay updated with your activity.</p>
        </div>
        <Button variant="outline"><Check className="w-4 h-4 mr-2" /> Mark all read</Button>
      </motion.div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl divide-y divide-white/10">
        {notifications.map((n, i) => (
          <motion.div key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className={`p-4 flex items-start gap-4 hover:bg-white/5 transition-colors ${n.unread ? "bg-red-500/5" : ""}`}>
            <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0">
              <Bell className="w-5 h-5 text-red-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium">{n.title}</h3>
                {n.unread && <span className="w-2 h-2 rounded-full bg-red-500" />}
              </div>
              <p className="text-sm text-white/60">{n.desc}</p>
              <p className="text-xs text-white/40 mt-1">{n.time}</p>
            </div>
            <button className="p-2 hover:bg-white/10 rounded"><Trash2 className="w-4 h-4 text-white/60" /></button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}