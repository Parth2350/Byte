import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { About } from "@/components/landing/About";
import { Timeline } from "@/components/landing/Timeline";
import { Prizes } from "@/components/landing/Prizes";
import { ByteCoins } from "@/components/landing/ByteCoins";
import { Contact } from "@/components/landing/Contact";
import { Sponsors } from "@/components/landing/Sponsors";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <main className="relative overflow-x-hidden">
      <Navbar />
      <Hero />
      <About />
      <Timeline />
      <Prizes />
      <ByteCoins />
      <Contact />
      <Sponsors />
      {/* FAQ kept at the very end, just before the footer */}
      <FAQ />
      <Footer />
    </main>
  );
}
