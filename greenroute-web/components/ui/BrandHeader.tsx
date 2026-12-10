'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface BrandHeaderProps {
  title?: string;
  subtitle?: string;
  badgeSize?: number;
}

export const BrandHeader: React.FC<BrandHeaderProps> = ({
  title = 'GreenRoute',
  subtitle = 'Eco-Friendly Navigation System',
}) => {
  return (
    <div className="flex flex-col items-center text-center pt-8 pb-4 z-10">
      {/* 120px Circular Card Badge matching Android App */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white flex items-center justify-center shadow-xl border-2 border-emerald-200 p-4 relative group"
      >
        <div className="w-16 h-16 sm:w-20 sm:h-20 text-emerald-600 flex items-center justify-center transition-transform group-hover:scale-105">
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" />
          </svg>
        </div>
      </motion.div>

      <motion.h1
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mt-4 text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
      >
        {title}
      </motion.h1>

      <motion.p
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="mt-1 text-sm sm:text-base font-semibold text-emerald-100/90"
      >
        {subtitle}
      </motion.p>
    </div>
  );
};
