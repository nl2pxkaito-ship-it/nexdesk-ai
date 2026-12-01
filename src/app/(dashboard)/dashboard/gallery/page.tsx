"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Download, Heart, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGalleryStore } from "@/store/use-gallery";
import { cn } from "@/lib/utils";

const sampleImages = [
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
  "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=800",
  "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=800",
  "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
  "https://images.unsplash.com/photo-1620121692029-d088224ddc74?w=800",
  "https://images.unsplash.com/photo-1635322966219-b75ed372eb01?w=800",
  "https://images.unsplash.com/photo-1618172193763-c511deb635ca?w=800",
  "https://images.unsplash.com/photo-1634986666676-ec8fd927c23d?w=800",
];

export default function GalleryPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [preview, setPreview] = useState<string | null>(null);
  const { favorites, toggleFavorite } = useGalleryStore();

  const filtered = sampleImages.filter((_, i) => {
    if (filter === "favorites") return favorites.includes(String(i));
    return true;
  });

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Gallery</h1>
        <p className="text-white/60">Browse and manage your generated images.</p>
      </motion.div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <Input placeholder="Search images..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <div className="flex gap-2">
          {["all", "favorites"].map((f) => (
            <Button key={f} variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">{f}</Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((url, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} className="group relative rounded-xl overflow-hidden border border-white/10 bg-white/5 aspect-square cursor-pointer" onClick={() => setPreview(url)}>
            <img src={url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute bottom-3 left-3 right-3 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={(e) => { e.stopPropagation(); toggleFavorite(String(i)); }}>
                  <Heart className={cn("w-4 h-4", favorites.includes(String(i)) && "fill-red-500 text-red-500")} />
                </Button>
                <Button size="sm" variant="outline" className="flex-1"><Download className="w-4 h-4" /></Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-6" onClick={() => setPreview(null)}>
          <img src={preview} alt="" className="max-w-full max-h-full rounded-xl" />
        </div>
      )}
    </div>
  );
}