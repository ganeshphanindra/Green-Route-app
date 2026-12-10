'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';
import { getUserProfile, UserProfileData } from '@/firebase/firestore';
import { FloatingLeaves } from '@/components/ui/FloatingLeaves';

import { useMounted } from '@/hooks/useMounted';

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();
  const [profile, setProfile] = useState<UserProfileData | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      getUserProfile(user.uid).then((data) => {
        if (data) setProfile(data);
      });
    }
  }, [user, authLoading]);

  if (!mounted) return null;

  const displayName =
    profile?.name || user?.displayName || (user?.email ? user.email.split('@')[0] : 'Green Route');
  const userPhoto =
    profile?.profileImage || profile?.photoUrl || user?.photoURL || '';

  return (
    <div
      suppressHydrationWarning
      className="min-h-screen w-full bg-gradient-to-br from-[#E8F5E9] via-[#F1F8E9] to-[#E0F2F1] dark:from-zinc-950 dark:via-emerald-950/70 dark:to-zinc-950 flex flex-col items-center justify-between p-6 relative overflow-x-hidden font-sans select-none"
    >
      {/* Animated Floating Leaves Particles */}
      <FloatingLeaves />

      {/* Sunlight Radial Glow Overlay matching activity_home.xml */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[350px] h-[350px] sm:w-[500px] sm:h-[500px] bg-gradient-to-b from-emerald-300/40 via-teal-200/20 to-transparent dark:from-emerald-800/30 dark:to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Main Scrollable Canvas */}
      <main className="w-full max-w-md mx-auto my-auto flex flex-col items-center text-center relative z-10 py-8 gap-6">
        {/* Top Header: Large Circular Profile Picture with Soft Glow matching activity_home.xml */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-[#2E7D32] dark:border-emerald-400 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden relative flex items-center justify-center">
            {userPhoto ? (
              <Image
                src={userPhoto}
                alt={displayName}
                fill
                className="object-cover"
              />
            ) : (
              <span className="text-5xl font-black text-[#2E7D32] dark:text-emerald-400">
                {(displayName || 'G').charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </motion.div>

        {/* Greeting & Display Name */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col items-center gap-0.5"
        >
          <span className="text-lg font-bold text-gray-600 dark:text-emerald-300">
            Hello,
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B5E20] dark:text-white tracking-tight">
            {displayName}
          </h2>

          {/* Leaf Divider */}
          <div className="flex items-center gap-3 my-3">
            <div className="w-12 h-[1.5px] bg-[#A7F3D0] dark:bg-emerald-800" />
            <span className="text-xl text-[#2E7D32] dark:text-emerald-400">🌿</span>
            <div className="w-12 h-[1.5px] bg-[#A7F3D0] dark:bg-emerald-800" />
          </div>
        </motion.div>

        {/* Hero Section: Title & Subtitle matching activity_home.xml */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col items-center gap-3"
        >
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
            Start Your
            <br />
            <span className="text-[#2E7D32] dark:text-emerald-400">Eco Journey</span>
          </h1>

          <p className="text-sm sm:text-base font-semibold text-gray-600 dark:text-gray-300 max-w-xs leading-relaxed">
            Let&apos;s make the planet greener together.
            <br />
            Every trip saves carbon.
          </p>
        </motion.div>

        {/* Eco Landscape SVG Illustration Graphic */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="w-full max-w-xs h-32 flex items-center justify-center my-2 text-6xl"
        >
          🏙️ 🚲 🌳 ⚡ 🌿
        </motion.div>

        {/* Primary Action Button: Start Journey matching activity_home.xml */}
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          onClick={() => router.push('/dashboard')}
          className="w-full h-15 rounded-[30px] bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] hover:from-[#1B5E20] hover:to-[#0F9D58] text-white font-extrabold text-lg shadow-2xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all"
        >
          <span>Start Journey</span>
          <FiArrowRight className="w-6 h-6" />
        </motion.button>
      </main>
    </div>
  );
}
