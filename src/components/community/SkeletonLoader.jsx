import React from 'react';
import { motion } from 'framer-motion';

export default function SkeletonLoader() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto h-full flex flex-col gap-6 opacity-30"
    >
      <div className="h-32 bg-white/5 rounded-3xl overflow-hidden glass-effect animate-pulse relative">
         <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
           <div className="h-48 glass-effect bg-white/5 rounded-2xl animate-pulse"></div>
           <div className="h-64 glass-effect bg-white/5 rounded-2xl animate-pulse"></div>
        </div>
        <div className="md:col-span-2 glass-effect bg-white/5 rounded-2xl h-96 animate-pulse">
        </div>
      </div>
    </motion.div>
  );
}
