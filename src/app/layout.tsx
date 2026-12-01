import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: "NexDesk AI — The Ultimate AI Workspace",
    template: "%s | NexDesk AI",
  },
  description:
    "NexDesk AI is the all-in-one AI workspace for developers, creators, and teams. Chat, generate images, write Lua scripts, and more.",
  keywords: ["AI", "ChatGPT", "Image Generator", "Roblox", "Lua", "Workspace", "SaaS"],
  authors: [{ name: "NexDesk Team" }],
  creator: "NexDesk AI",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nexdesk.ai",
    title: "NexDesk AI — The Ultimate AI Workspace",
    description: "Chat, generate images, write Lua scripts, and more.",
    siteName: "NexDesk AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "NexDesk AI",
    description: "The Ultimate AI Workspace",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#dc2626",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans bg-black text-white min-h-screen`}>
        {children}
      </body>
    </html>
  );
}