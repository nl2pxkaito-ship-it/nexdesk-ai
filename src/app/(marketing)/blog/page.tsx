import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/marketing/footer";
import Link from "next/link";

const posts = [
  { title: "Introducing NexDesk AI 2.0", category: "Announcement", date: "Jun 25, 2026", excerpt: "We're excited to announce the biggest update to NexDesk AI yet, with new features and improvements." },
  { title: "Build a Roblox Tycoon with NexDesk AI", category: "Tutorial", date: "Jun 20, 2026", excerpt: "Plan a Roblox game system and generate complete Lua files with explanations in AI Chat." },
  { title: "Create a Python Project with AI Chat", category: "Developer Guide", date: "Jun 15, 2026", excerpt: "Turn a project idea into complete Python files, setup steps, and code you can copy." },
  { title: "10 Tips for Better AI Prompts", category: "Guide", date: "Jun 10, 2026", excerpt: "Master the art of prompt engineering to get better results from AI models." },
  { title: "NexDesk vs Traditional Tools", category: "Comparison", date: "Jun 5, 2026", excerpt: "Why teams are switching from multiple tools to a single AI workspace." },
  { title: "Security Best Practices", category: "Security", date: "Jun 1, 2026", excerpt: "How we protect your data and what you can do to keep your account secure." },
];

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="pt-32 pb-20 px-6">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-5xl font-bold mb-4">Blog</h1>
          <p className="text-white/60 text-lg mb-12">Latest news, tutorials, and insights from the NexDesk team.</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link key={post.title} href="/docs" className="group">
                <article className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 hover:border-red-500/30 transition-all h-full">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs text-red-400 font-semibold">{post.category}</span>
                    <span className="text-xs text-white/40">{post.date}</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-red-400 transition-colors">{post.title}</h3>
                  <p className="text-white/60 text-sm">{post.excerpt}</p>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}