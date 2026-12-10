'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';

export default function SplashPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!loading) {
        if (user) {
          router.push('/welcome');
        } else {
          router.push('/login');
        }
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [user, loading, router]);

  return (
    <div
      suppressHydrationWarning
      className="min-h-screen w-full bg-[#E8F5E9] dark:bg-zinc-950 flex flex-col items-center justify-center p-6 select-none relative overflow-hidden"
    >
      {/* Soft Background Radial Light */}
      <div className="absolute w-[400px] h-[400px] bg-emerald-200/50 dark:bg-emerald-950/40 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col items-center text-center z-10"
      >
        {/* 120dp Circular Card Icon matching Android activity_splash.xml */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white dark:bg-zinc-900 border-4 border-[#2E7D32] shadow-2xl flex items-center justify-center mb-6"
        >
          <span className="text-5xl sm:text-6xl">🌿</span>
        </motion.div>

        {/* Title Logo matching activity_splash.xml */}
        <h1 className="text-3xl sm:text-4xl font-black text-[#2E7D32] dark:text-emerald-400 tracking-tight">
          GreenRoute
        </h1>

        {/* Subtitle matching activity_splash.xml */}
        <p className="text-base sm:text-lg font-bold text-[#388E3C] dark:text-emerald-300 mt-2 max-w-xs">
          Eco-Friendly Route Recommendation
        </p>

        {/* Circular Progress Indicator */}
        <div className="mt-10 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-[#2E7D32] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-[#2E7D32]/80 dark:text-emerald-400/80">
            Initializing GreenRoute Engine...
          </span>
        </div>
      </motion.div>
    </div>
  );
}
