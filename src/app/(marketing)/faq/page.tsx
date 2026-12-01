import { Navbar } from "@/components/layout/navbar";
import { FAQSection } from "@/components/marketing/faq";
import { Footer } from "@/components/marketing/footer";

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="pt-24">
        <FAQSection />
      </div>
      <Footer />
    </main>
  );
}