'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight, FiNavigation } from 'react-icons/fi';

export interface EcoJourneyCardProps {
  onStartClick?: () => void;
}

export const EcoJourneyCard: React.FC<EcoJourneyCardProps> = ({
  onStartClick,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="w-full relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 p-6 text-white shadow-xl border border-emerald-500/30"
    >
      {/* Decorative Eco Glow & Leaf Graphic Overlay */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-2 right-4 w-24 h-24 text-emerald-300/10 pointer-events-none">
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M17 8C8 10 59 16.17 3.83 12 1.95 7.83 3.83 5.95 5.95 5.95 12 8 17 8 17M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col items-start gap-3">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-semibold">
          <FiNavigation className="w-3.5 h-3.5" />
          <span>Eco Navigation Active</span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
          Start Your <br />
          <span className="text-emerald-200">Eco Journey</span>
        </h3>

        <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-sm">
          Let&apos;s make the planet greener together. Every trip saves carbon.
        </p>

        {/* Large Start Navigation Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStartClick}
          className="mt-2 h-14 w-full sm:w-auto px-8 rounded-2xl bg-white text-emerald-900 font-extrabold text-base flex items-center justify-center gap-3 shadow-lg hover:bg-emerald-50 transition-all"
        >
          <span>Start Navigation</span>
          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center">
            <FiArrowRight className="w-4 h-4" />
          </div>
        </motion.button>
      </div>
    </motion.div>
  );
};
