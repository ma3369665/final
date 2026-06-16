import React from 'react';
import { Zap } from 'lucide-react';

const Footer = () => (
  <footer className="border-t border-white/5 pt-12 pb-8 px-6 bg-[var(--color-brand-bg)]">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
      <div className="flex items-center gap-2 group cursor-default">
        <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-[var(--color-brand-primary)]/20 blur-xl rounded-full group-hover:bg-[var(--color-brand-primary)]/40 transition-all duration-500"></div>
            <img src="/logo.png" alt="Growgress Logo" className="w-8 h-8 object-contain relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-md" />
        </div>
        <span className="bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-300 bg-clip-text text-transparent font-heading font-bold text-lg drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(34,197,94,0.5)] transition-all duration-500">Growgress</span>
      </div>
      <div className="text-sm text-white/40">
        © {new Date().getFullYear()} Growgress Inc. All rights reserved.
      </div>
      <div className="flex gap-6 text-sm text-white/40">
        <a href="#" className="hover:text-[var(--color-brand-primary)] transition-colors">Privacy</a>
        <a href="#" className="hover:text-[var(--color-brand-primary)] transition-colors">Terms</a>
        <a href="#" className="hover:text-[var(--color-brand-primary)] transition-colors">Twitter</a>
      </div>
    </div>
  </footer>
);

export default Footer;
