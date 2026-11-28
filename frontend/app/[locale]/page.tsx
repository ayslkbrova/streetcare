import { Navbar } from '@/components/navbar';
import { HeroSection } from '@/components/hero-section';
import { FeaturesSection } from '@/components/features-section';
import { MapSection } from '@/components/map-section';
import { DonationSection } from '@/components/donation-section';
import { LostFoundSection } from '@/components/lost-found-section';
import { CTASection } from '@/components/cta-section';
import { Footer } from '@/components/footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <MapSection />
        <DonationSection />
        <LostFoundSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
