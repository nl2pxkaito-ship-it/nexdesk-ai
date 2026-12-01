import { Navbar } from "@/components/layout/navbar";
import { PricingSection } from "@/components/marketing/pricing";
import { Footer } from "@/components/marketing/footer";

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="pt-24">
        <PricingSection />
      </div>
      <Footer />
    </main>
  );
}