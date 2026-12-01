"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Download, Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGalleryStore } from "@/store/use-gallery";
import { cn } from "@/lib/utils";

const categories = [
  "Logo", "Gaming Logo", "Esport Logo", "Company Logo", "Banner", "UI Design",
  "Landing Page", "Dashboard", "Mobile App", "Website", "YouTube Thumbnail",
  "Avatar", "Profile Photo", "Icon", "Mascot", "Wallpaper", "Poster", "Flyer",
  "Advertisement", "Business Card", "Full Branding"
];

export default function ImageGenPage() {
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState("Logo");
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState<string[]>([]);
  const { addImage, toggleFavorite } = useGalleryStore();

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    setLoading(true);
    // Simulate generation
    setTimeout(() => {
      const urls = [
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
        "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=800",
        "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=800",
        "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
      ];
      setGenerated(urls);
      urls.forEach((url, i) => {
        addImage({ id: Math.random().toString(36).substring(2), url, prompt, category, favorite: false, createdAt: new Date().toISOString() });
      });
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Image Generator</h1>
        <p className="text-white/60">Create stunning visuals with AI. Just describe what you want.</p>
      </motion.div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c} onClick={() => setCategory(c)} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all", category === c ? "bg-red-600 text-white" : "bg-white/5 text-white/70 hover:bg-white/10")}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic gaming logo with red and black colors, neon effects..."
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 resize-none"
            />
          </div>
          <Button onClick={handleGenerate} disabled={loading || !prompt.trim()} className="w-full md:w-auto">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : <><Sparkles className="w-4 h-4 mr-2" /> Generate Images</>}
          </Button>
        </div>
      </div>

      {generated.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Generated Images</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {generated.map((url, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} className="group relative rounded-xl overflow-hidden border border-white/10 bg-white/5 aspect-square">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-3 left-3 right-3 flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1"><Heart className="w-4 h-4" /></Button>
                    <Button size="sm" variant="outline" className="flex-1"><Download className="w-4 h-4" /></Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}