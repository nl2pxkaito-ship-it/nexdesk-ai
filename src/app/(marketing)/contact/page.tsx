"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MessageSquare, Send } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/marketing/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="pt-32 pb-20 px-6">
        <div className="mx-auto max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-5xl font-bold mb-4">Get in Touch</h1>
            <p className="text-white/60 text-lg mb-12">Have a question? We'd love to hear from you.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
              <Mail className="w-8 h-8 text-red-500 mb-3" />
              <h3 className="font-semibold mb-1">Email</h3>
              <p className="text-white/60 text-sm">support@nexdesk.ai</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
              <MessageSquare className="w-8 h-8 text-red-500 mb-3" />
              <h3 className="font-semibold mb-1">Live Chat</h3>
              <p className="text-white/60 text-sm">Available 24/7</p>
            </div>
          </div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onSubmit={(e) => { e.preventDefault(); setSent(true); }}
            className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 space-y-4"
          >
            {sent ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">✓</div>
                <h3 className="text-xl font-semibold mb-2">Message sent!</h3>
                <p className="text-white/60">We'll get back to you soon.</p>
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <Input placeholder="Your name" required />
                  <Input type="email" placeholder="Your email" required />
                </div>
                <Input placeholder="Subject" required />
                <textarea
                  placeholder="Your message"
                  required
                  rows={6}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 resize-none"
                />
                <Button type="submit" className="w-full">
                  <Send className="mr-2 w-4 h-4" /> Send Message
                </Button>
              </>
            )}
          </motion.form>
        </div>
      </div>
      <Footer />
    </main>
  );
}