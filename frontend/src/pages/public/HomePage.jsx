import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

import HeroSection from '@/components/events/HeroSection';
import EventCatalog from '@/components/events/EventCatalog';

import CertificateBanner from '@/components/events/CertificateBanner';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pt-8 lg:px-8">
        <HeroSection />

        <EventCatalog />
        <CertificateBanner />
        
      </main>

      <Footer />
    </div>
  );
}