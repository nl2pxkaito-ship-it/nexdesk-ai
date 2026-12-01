"use client";
import Image from "next/image";
import Link from "next/link";

export function LogoMark({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src="/nexdesk-neon-logo.png"
      alt=""
      width={size}
      height={size}
      className={className ?? "object-contain"}
    />
  );
}

export function Logo({ size = "default" }: { size?: "small" | "default" | "large" }) {
  const sizes = {
    small: "text-xl",
    default: "text-2xl",
    large: "text-4xl",
  };
  const markSizes = {
    small: 36,
    default: 40,
    large: 64,
  };

  return (
    <Link href="/" className="flex items-center gap-2 group">
      <LogoMark
        size={markSizes[size]}
        className="shrink-0 object-contain drop-shadow-[0_0_10px_rgba(239,68,68,0.55)] transition-transform duration-300 group-hover:scale-105"
      />
      <div className="flex items-baseline">
        <span className={`${sizes[size]} font-bold tracking-tight`}>
          <span className="text-white">Nex</span>
          <span className="bg-gradient-to-r from-red-500 to-red-700 bg-clip-text text-transparent">Desk</span>
        </span>
        <span className={`${sizes[size]} font-light text-white/60 ml-1`}>AI</span>
      </div>
    </Link>
  );
}