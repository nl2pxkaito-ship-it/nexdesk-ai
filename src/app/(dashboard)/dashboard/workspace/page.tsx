"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { FolderPlus, FileText, MoreVertical, Trash2, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialProjects = [
  { id: "1", name: "Roblox Tycoon", type: "Lua", updated: "2 hours ago" },
  { id: "2", name: "Gaming Logo Design", type: "Image", updated: "5 hours ago" },
  { id: "3", name: "Chat Bot Integration", type: "Chat", updated: "1 day ago" },
  { id: "4", name: "Admin Panel Script", type: "Lua", updated: "2 days ago" },
];

export default function WorkspacePage() {
  const [projects, setProjects] = useState(initialProjects);
  const [filter, setFilter] = useState("");

  const filtered = projects.filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Workspace</h1>
          <p className="text-white/60">Manage all your projects in one place.</p>
        </div>
        <Button><FolderPlus className="w-4 h-4 mr-2" /> New Project</Button>
      </motion.div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
        <Input placeholder="Search projects..." value={filter} onChange={(e) => setFilter(e.target.value)} className="mb-4" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project, i) => (
            <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="group rounded-xl border border-white/10 bg-black/30 p-5 hover:border-red-500/30 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-red-500" />
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-semibold mb-1">{project.name}</h3>
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>{project.type}</span>
                <span>{project.updated}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}