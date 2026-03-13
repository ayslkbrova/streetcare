import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { MapSection } from "@/components/map-section"
import { DonationSection } from "@/components/donation-section"
import { LostFoundSection } from "@/components/lost-found-section"
import { CTASection } from "@/components/cta-section"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <MapSection />
        <DonationSection />
        <LostFoundSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
