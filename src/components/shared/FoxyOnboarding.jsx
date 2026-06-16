import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamificationStore } from '../../store/useGamificationStore';
import { ChevronRight, ArrowRight } from 'lucide-react';

const SLIDES = [
  {
    id: 'greeting',
    image: '/assets/pet/onboarding/fox-greeting.png',
    text: "Greetings. I am Foxy, your Executive Productivity Co-Pilot. 🦊",
    filter: 'drop-shadow-[0_0_40px_rgba(251,146,60,0.5)]'
  },
  {
    id: 'reading',
    image: '/assets/pet/onboarding/fox-reading.png',
    text: "Growgress tracks objectives and enforces operational discipline. We will scale together.",
    filter: 'drop-shadow-[0_0_40px_rgba(96,165,250,0.4)]'
  },
  {
    id: 'rewards',
    image: '/assets/pet/onboarding/fox-rewards.png',
    text: "Every objective completed and every focus session executed will generate XP & Operational Funds. ⭐🪙",
    filter: 'drop-shadow-[0_0_40px_rgba(250,204,21,0.4)]'
  },
  {
    id: 'evolution',
    image: '/assets/pet/onboarding/fox-evolution.png',
    text: "As your productivity scales, my systems will evolve—from baseline metrics to Legendary Operational Status. 🌟",
    filter: 'drop-shadow-[0_0_40px_rgba(167,139,250,0.4)]'
  },
  {
    id: 'heart',
    image: '/assets/pet/onboarding/fox-heart.png',
    text: "However, my systems require maintenance. Refuel me, maintain morale, and we will dominate our objectives. Ready? 🚀",
    filter: 'drop-shadow-[0_0_40px_rgba(244,114,182,0.4)]'
  }
];

export default function FoxyOnboarding() {
  const { hasCompletedOnboarding, completeOnboarding } = useGamificationStore();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Prevent background scrolling while onboarding is active
  useEffect(() => {
    if (!hasCompletedOnboarding) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [hasCompletedOnboarding]);

  if (hasCompletedOnboarding) return null;

  const handleNext = () => {
    if (currentSlideIndex < SLIDES.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    } else {
      finishOnboarding();
    }
  };

  const finishOnboarding = () => {
    // Play a success sound
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [523, 659, 784, 1047].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = f; osc.type = 'triangle';
        gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.5);
        osc.start(ctx.currentTime + i * 0.15);
        osc.stop(ctx.currentTime + i * 0.15 + 0.5);
      });
    } catch {}
    
    completeOnboarding();
  };

  const slide = SLIDES[currentSlideIndex];

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center bg-[#0a0d14]/95 backdrop-blur-md overflow-hidden p-4 sm:p-6">
      {/* Ambient background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white opacity-20"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              scale: Math.random() * 0.5 + 0.5
            }}
            animate={{
              y: [null, Math.random() * -100 - 50],
              opacity: [0.2, 0.5, 0]
            }}
            transition={{
              duration: Math.random() * 5 + 5,
              repeat: Infinity,
              ease: "linear"
            }}
            style={{
              width: Math.random() * 6 + 2 + 'px',
              height: Math.random() * 6 + 2 + 'px',
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full h-full max-w-4xl flex flex-col items-center justify-between py-2 sm:py-4">
        {/* Skip button logic */}
        <div className="w-full flex justify-end shrink-0 mb-2">
          <button 
            onClick={finishOnboarding}
            className="text-white/50 hover:text-white/80 font-medium text-xs sm:text-sm transition-colors py-1.5 px-4 rounded-full bg-white/5 hover:bg-white/10"
          >
            Skip Intro
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlideIndex}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 1.05 }}
            transition={{ duration: 0.5, type: 'spring' }}
            className="flex flex-col items-center w-full flex-1 min-h-0 justify-center gap-4 sm:gap-8"
          >
            {/* Image Container */}
            <div className="relative w-full max-w-[240px] sm:max-w-[320px] md:max-w-[400px] flex-1 min-h-0 max-h-[35vh] sm:max-h-[45vh] flex items-center justify-center shrink">
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className={`w-full h-full relative z-10 flex items-center justify-center ${slide.filter}`}
              >
                <img 
                  src={slide.image} 
                  alt="Foxy Onboarding" 
                  className="max-w-full max-h-full object-contain drop-shadow-2xl rounded-2xl" 
                />
              </motion.div>
              
              {/* Radial glow behind image */}
              <div className="absolute inset-0 bg-orange-500/10 blur-[80px] rounded-full z-0" />
            </div>

            {/* Dialogue Box */}
            <div className="w-full max-w-2xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 sm:p-8 shadow-2xl relative shrink-0">
              {/* Decorative speaker arrow */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-white/10 border-t border-l border-white/20 rotate-45 backdrop-blur-xl" />
              
              <div className="min-h-[60px] sm:min-h-[80px] flex items-center justify-center">
                <p className="text-base sm:text-xl md:text-2xl font-bold text-white text-center leading-relaxed">
                  {slide.text}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        <div className="w-full max-w-2xl flex items-center justify-between gap-4 shrink-0 mt-4 sm:mt-6">
          {/* Progress dots */}
          <div className="flex gap-2">
            {SLIDES.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 ${
                  i === currentSlideIndex 
                    ? 'w-6 sm:w-8 bg-orange-400' 
                    : i < currentSlideIndex 
                      ? 'w-2 sm:w-2.5 bg-orange-400/50' 
                      : 'w-2 sm:w-2.5 bg-white/20'
                }`} 
              />
            ))}
          </div>

          <motion.button
            onClick={handleNext}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full font-bold text-sm sm:text-lg 
              transition-all duration-300 shadow-lg bg-orange-500 text-white hover:bg-orange-400 shadow-orange-500/25 cursor-pointer shrink-0
            `}
          >
            {currentSlideIndex === SLIDES.length - 1 ? "Let's Begin!" : "Next"}
            {currentSlideIndex === SLIDES.length - 1 ? <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" /> : <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
