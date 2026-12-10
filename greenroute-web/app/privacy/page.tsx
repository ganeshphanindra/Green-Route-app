'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiShield, FiLock, FiEyeOff, FiCheckCircle } from 'react-icons/fi';
import { Navbar } from '@/components/navigation/Navbar';

export default function PrivacyPolicyPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-32 relative overflow-x-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-80 bg-gradient-to-b from-emerald-200/40 via-teal-100/20 to-transparent dark:from-emerald-950/40 dark:to-transparent pointer-events-none rounded-b-[60px]" />

      <main className="max-w-md sm:max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-5 pt-6 relative z-10">
        {/* Top Header matching PrivacyPolicyActivity in Android */}
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-full bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 transition-colors"
              aria-label="Back"
            >
              <FiArrowLeft className="w-5 h-5 text-gray-800 dark:text-white" />
            </button>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              Privacy Policy
            </h1>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E8F5E9] dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 font-extrabold text-xs">
            GreenRoute Security
          </span>
        </div>

        {/* Content Card matching PrivacyPolicyActivity.java */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-6"
        >
          <div className="flex items-center gap-3 text-[#2E7D32] dark:text-emerald-400">
            <FiShield className="w-8 h-8" />
            <div>
              <h2 className="text-lg font-black text-gray-900 dark:text-white">
                Your Privacy & Data Protection
              </h2>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Last updated: August 2026 • GreenRoute Inc.
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4 text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <section className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-gray-100 dark:border-zinc-700/50">
              <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white text-sm">
                <FiLock className="w-4 h-4 text-[#2E7D32]" />
                <h3>1. Encryption & Data Minimization</h3>
              </div>
              <p>
                GreenRoute strictly encrypts all user location data, travel routes, and telemetry. We store zero personal location records without your explicit consent.
              </p>
            </section>

            <section className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-gray-100 dark:border-zinc-700/50">
              <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white text-sm">
                <FiEyeOff className="w-4 h-4 text-[#2E7D32]" />
                <h3>2. Account & Profile Storage</h3>
              </div>
              <p>
                User profile details, vehicle preferences, and eco trip statistics are securely hosted on Google Cloud Firebase Firestore infrastructure with strict security rules.
              </p>
            </section>

            <section className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-gray-100 dark:border-zinc-700/50">
              <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white text-sm">
                <FiCheckCircle className="w-4 h-4 text-[#2E7D32]" />
                <h3>3. Third-Party Routing Services</h3>
              </div>
              <p>
                Geocoding and routing requests are processed via OpenRouteService and OSRM APIs using anonymous coordinate queries. No identifiable user details are passed to external routing providers.
              </p>
            </section>
          </div>
        </motion.div>
      </main>

      <Navbar />
    </div>
  );
}
