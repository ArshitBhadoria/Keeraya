
import React, { Suspense } from "react";
import { AvailableNearYou } from "@/components/AvailableNearYou";
import { BrowseCategories } from "@/components/BrowseCategories";
import { Footer } from "@/components/Footer";
import { HeroBackground } from "@/components/HeroBackground";
import { HeroSection } from "@/components/HeroSection";
import { HomeEntryGate } from "@/components/HomeEntryGate";
import { HowItWorks } from "@/components/HowItWorks";
import { TrustAndSafety } from "@/components/TrustAndSafety";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#fafafa]">
      <Suspense fallback={null}>
        <HomeEntryGate />
      </Suspense>

      <HeroBackground />
      <HeroSection />
      <BrowseCategories />
      <AvailableNearYou />
      <HowItWorks />
      <TrustAndSafety />

      <Footer />
    </main>
  );
}
