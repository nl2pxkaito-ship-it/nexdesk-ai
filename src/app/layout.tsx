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
    "NexDesk AI helps developers create complete projects, copy code, and get clear setup instructions across programming languages.",
  keywords: ["AI", "coding assistant", "code generation", "Roblox", "Lua", "Python", "JavaScript", "C++"],
  authors: [{ name: "NexDesk Team" }],
  creator: "NexDesk AI",
  icons: {
    icon: "/nexdesk-neon-logo.png",
    apple: "/nexdesk-neon-logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nexdesk.ai",
    title: "NexDesk AI — The Ultimate AI Workspace",
    description: "Generate complete code, copy files, and get setup instructions with NexDesk AI.",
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
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans bg-black text-white min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
