"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Code2, Copy, Check, Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const templates = [
  { label: "RemoteEvent", code: `local ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal remote = Instance.new("RemoteEvent")\nremote.Name = "MyEvent"\nremote.Parent = ReplicatedStorage\n\nremote.OnServerEvent:Connect(function(player, data)\n    print(player.Name .. " fired the event")\nend)` },
  { label: "DataStore", code: `local DataStoreService = game:GetService("DataStoreService")\nlocal store = DataStoreService:GetDataStore("PlayerData")\n\ngame.Players.PlayerAdded:Connect(function(player)\n    local data = store:GetAsync(player.UserId) or {}\n    print("Loaded data for " .. player.Name)\nend)` },
  { label: "Leaderstats", code: `game.Players.PlayerAdded:Connect(function(player)\n    local leaderstats = Instance.new("Folder")\n    leaderstats.Name = "leaderstats"\n    leaderstats.Parent = player\n\n    local coins = Instance.new("IntValue")\n    coins.Name = "Coins"\n    coins.Value = 0\n    coins.Parent = leaderstats\nend)` },
  { label: "Inventory", code: `local Inventory = {}\nInventory.__index = Inventory\n\nfunction Inventory.new(player)\n    local self = setmetatable({}, Inventory)\n    self.player = player\n    self.items = {}\n    return self\nend\n\nfunction Inventory:AddItem(item)\n    table.insert(self.items, item)\nend` },
  { label: "Combat System", code: `local Combat = {}\nCombat.Damage = 10\nCombat.Range = 5\n\nfunction Combat:Attack(attacker, target)\n    local distance = (attacker.Character.HumanoidRootPart.Position - target.Character.HumanoidRootPart.Position).Magnitude\n    if distance <= self.Range then\n        target.Character.Humanoid:TakeDamage(self.Damage)\n    end\nend\n\nreturn Combat` },
  { label: "Admin Panel", code: `local Admins = { "Player1", "Player2" }\n\nlocal function isAdmin(player)\n    return table.find(Admins, player.Name) ~= nil\nend\n\ngame.Players.PlayerAdded:Connect(function(player)\n    if isAdmin(player) then\n        print(player.Name .. " is an admin")\n    end\nend)` },
  { label: "Tycoon", code: `local Tycoon = {}\nTycoon.Money = 0\nTycoon.Income = 10\n\nfunction Tycoon:Start()\n    while true do\n        wait(1)\n        self.Money = self.Money + self.Income\n        print("Money: " .. self.Money)\n    end\nend\n\nreturn Tycoon` },
  { label: "Simulator", code: `local Simulator = {}\nSimulator.Strength = 1\nSimulator.Rebirths = 0\n\nfunction Simulator:Train(player)\n    self.Strength = self.Strength + 1\n    print(player.Name .. " trained! Strength: " .. self.Strength)\nend\n\nreturn Simulator` },
];

export default function DashboardLuaGenPage() {
  const [prompt, setPrompt] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      const code = selectedTemplate
        ? templates.find((t) => t.label === selectedTemplate)?.code ?? ""
        : `-- Generated Lua script for: ${prompt}\n\nlocal function main()\n    print("Hello from NexDesk AI!")\n    -- Your logic here\nend\n\nmain()`;
      setOutput(code);
      setLoading(false);
    }, 1500);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Lua Generator</h1>
        <p className="text-white/60">Generate, optimize, and debug Roblox Lua scripts with AI.</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
            <label className="text-sm font-medium mb-3 block">Templates</label>
            <div className="grid grid-cols-2 gap-2">
              {templates.map((t) => (
                <button key={t.label} onClick={() => setSelectedTemplate(t.label)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all text-left", selectedTemplate === t.label ? "bg-red-600 text-white" : "bg-white/5 text-white/70 hover:bg-white/10")}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Custom Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe what you want to build..."
                rows={4}
                className="w-full rounded-lg border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 resize-none font-mono"
              />
            </div>
            <Button onClick={handleGenerate} disabled={loading} className="w-full">
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : <><Code2 className="w-4 h-4 mr-2" /> Generate Script</>}
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-red-500" />
              <span className="text-sm font-medium">Output</span>
            </div>
            {output && (
              <Button size="sm" variant="outline" onClick={copyCode}>
                {copied ? <><Check className="w-3 h-3 mr-1" /> Copied</> : <><Copy className="w-3 h-3 mr-1" /> Copy</>}
              </Button>
            )}
          </div>
          <pre className="p-4 text-sm text-green-400 font-mono overflow-auto max-h-[500px] scrollbar-thin">
            {output || <span className="text-white/30">-- Your generated code will appear here</span>}
          </pre>
        </div>
      </div>
    </div>
  );
}