"use client";
import Link from "next/link";

export function Logo({ size = "default" }: { size?: "small" | "default" | "large" }) {
  const sizes = {
    small: "text-xl",
    default: "text-2xl",
    large: "text-4xl",
  };

  return (
    <Link href="/" className="flex items-center gap-2 group">
      <div className="relative">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center shadow-lg shadow-red-500/30">
          <span className="text-white font-bold text-lg">N</span>
        </div>
        <div className="absolute inset-0 rounded-lg bg-red-500 blur-lg opacity-30 group-hover:opacity-60 transition-opacity" />
      </div>
      <div className="flex items-baseline">
        <span className={`${sizes[size]} font-bold tracking-tight`}>
          <span className="text-white">Nex</span>
          <span className="bg-gradient-to-r from-red-500 to-red-700 bg-clip-text text-transparent">Deesk</span>
        </span>
        <span className={`${sizes[size]} font-light text-white/60 ml-1`}>AI</span>
      </div>
    </Link>
  );
}