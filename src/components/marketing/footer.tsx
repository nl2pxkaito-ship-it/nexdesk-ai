import { Logo } from "@/components/ui/logo";
import Link from "next/link";

const links = {
  Product: [{ label: "Features", href: "/#features" }, { label: "Changelog", href: "/docs" }, { label: "Docs", href: "/docs" }],
  Company: [{ label: "About", href: "/docs" }, { label: "Blog", href: "/blog" }, { label: "Careers", href: "/docs" }, { label: "Contact", href: "/contact" }],
  Legal: [{ label: "Privacy", href: "/docs" }, { label: "Terms", href: "/docs" }, { label: "Security", href: "/docs" }],
};

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/50 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid md:grid-cols-5 gap-8 mb-8">
          <div className="md:col-span-2">
            <Logo />
            <p className="text-white/60 text-sm mt-4 max-w-xs">
              The ultimate AI workspace for creators, developers, and teams.
            </p>
          </div>
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="font-semibold mb-4">{title}</h4>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-sm text-white/60 hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/50">© 2026 NexDesk AI. All rights reserved.</p>
          <div className="flex gap-4 text-sm text-white/50">
            <Link href="/docs" className="hover:text-white">Privacy</Link>
            <Link href="/docs" className="hover:text-white">Terms</Link>
            <Link href="/docs" className="hover:text-white">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}