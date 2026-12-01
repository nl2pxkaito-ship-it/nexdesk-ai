import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/marketing/footer";
import { Book, Code, MessageSquare, Settings, Shield } from "lucide-react";

const sections = [
  { icon: MessageSquare, title: "AI Chat & complete code", desc: "Ask for full projects in Lua, Python, JavaScript, HTML, C++, and more. Copy or download code blocks as source files, and get file placement and setup instructions." },
  { icon: Shield, title: "Safe & Premium modes", desc: "Use NexDeskAI Safe or unlock more direct responses with NexDeskAI Uncensored on Premium. Safety protections apply in both modes." },
  { icon: Code, title: "Code languages", desc: "Request complete implementations, explanations, dependencies, and instructions for running your project." },
  { icon: Settings, title: "Settings & Profile", desc: "Customize your workspace, manage notifications, and configure your account." },
  { icon: Book, title: "API Reference", desc: "Integrate NexDesk AI into your own applications with our REST API." },
];

export default function DocsPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="pt-32 pb-20 px-6">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-5xl font-bold mb-4">Documentation</h1>
          <p className="text-white/60 text-lg mb-12">Everything you need to know about NexDesk AI.</p>
          <div className="grid md:grid-cols-2 gap-6">
            {sections.map((s) => (
              <div key={s.title} className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:border-red-500/30 transition-all cursor-pointer group">
                <div className="w-12 h-12 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <s.icon className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{s.title}</h3>
                <p className="text-white/60 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}