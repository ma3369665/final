import React from 'react';
import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import RolesSection from '../components/landing/RolesSection';
import GamificationSection from '../components/landing/GamificationSection';
import CTASection from '../components/landing/CTASection';
import Footer from '../components/landing/Footer';
import '../components/landing/App.css'; 

export default function LandingPage() {
  return (
    <div className="h-full overflow-y-auto relative selection:bg-[var(--color-brand-primary)] selection:text-[#0e1115]">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <RolesSection />
      <GamificationSection />
      <CTASection />
      <Footer />
    </div>
  );
}
