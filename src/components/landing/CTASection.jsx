import React from 'react';
import { Link } from 'react-router-dom';

const CTASection = () => (
  <section className="py-32 px-6 relative flex flex-col items-center text-center overflow-hidden">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[var(--color-brand-primary)]/10 rounded-full blur-[100px] pointer-events-none"></div>
    
    <div className="relative z-10 max-w-2xl">
      <h2 className="text-4xl md:text-6xl font-heading font-bold mb-6 text-white">Ready to grow?</h2>
      <p className="text-xl text-white/70 mb-10">
        Join over 10,000 users who have transformed their daily grind into an engaging adventure.
      </p>
      <Link to="/signup" className="w-full sm:w-auto inline-block bg-[var(--color-brand-primary)] hover:brightness-110 text-[#0e1115] font-bold py-4 px-10 rounded-xl transition-all shadow-[0_0_20px_rgba(32,212,137,0.4)] hover:shadow-[0_0_40px_rgba(32,212,137,0.6)] hover:-translate-y-1 text-lg cursor-pointer">
        Get Started Free
      </Link>
    </div>
  </section>
);

export default CTASection;
