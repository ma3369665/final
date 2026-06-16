import React from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => (
  <motion.nav 
    initial={{ y: -100 }}
    animate={{ y: 0 }}
    transition={{ duration: 0.5, ease: "easeOut" }}
    className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-white/5 px-6 py-4"
  >
    <div className="max-w-7xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-2 group">
        <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-[var(--color-brand-primary)]/20 blur-xl rounded-full group-hover:bg-[var(--color-brand-primary)]/40 transition-all duration-500"></div>
            <img src="/logo.png" alt="Growgress Logo" className="w-8 h-8 object-contain relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-md" />
        </div>
        <span className="bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-300 bg-clip-text text-transparent font-heading font-bold text-xl tracking-tight drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(34,197,94,0.5)] transition-all duration-500">Growgress</span>
      </div>
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/80">
        <a href="#features" className="hover:text-white transition-colors">Features</a>
        <a href="#roles" className="hover:text-white transition-colors">Who it's for</a>
        <a href="#gamification" className="hover:text-white transition-colors">Gamification</a>
      </div>
      <div className="flex items-center gap-4">
        <Link to="/signin" className="hidden sm:block text-sm font-medium text-white/80 hover:text-white transition-colors cursor-pointer">Sign In</Link>
        <Link to="/signup" className="bg-[var(--color-brand-primary)] hover:brightness-110 text-[#0e1115] font-semibold py-2 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(32,212,137,0.3)] hover:shadow-[0_0_25px_rgba(32,212,137,0.5)] cursor-pointer">
          Get Started Free
        </Link>
      </div>
    </div>
  </motion.nav>
);

export default Navbar;
