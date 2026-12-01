"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Camera, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProfilePage() {
  const [name, setName] = useState("User");
  const [email, setEmail] = useState("user@nexdesk.ai");
  const [bio, setBio] = useState("AI enthusiast and developer");

  return (
    <div className="space-y-6 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Profile</h1>
        <p className="text-white/60">Manage your public profile.</p>
      </motion.div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-8">
        <div className="flex items-center gap-6 mb-8">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-red-900 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-red-500/30">U</div>
            <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-red-600 flex items-center justify-center border-2 border-black">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h2 className="text-xl font-semibold">{name}</h2>
            <p className="text-white/60 text-sm">{email}</p>
            <p className="text-white/40 text-xs mt-1">Free Plan</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Email</label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full rounded-lg border border-white/10 bg-black/50 px-4 py-3 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 resize-none" />
          </div>
          <Button><Save className="w-4 h-4 mr-2" /> Save Changes</Button>
        </div>
      </div>
    </div>
  );
}