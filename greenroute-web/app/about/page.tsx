'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiInfo, FiCode, FiCheckCircle } from 'react-icons/fi';
import { Navbar } from '@/components/navigation/Navbar';

export default function AboutPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-32 relative overflow-x-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-80 bg-gradient-to-b from-emerald-200/40 via-teal-100/20 to-transparent dark:from-emerald-950/40 dark:to-transparent pointer-events-none rounded-b-[60px]" />

      <main className="max-w-md sm:max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-5 pt-6 relative z-10">
        {/* Top Header matching AboutAppActivity in Android */}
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
              About GreenRoute
            </h1>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E8F5E9] dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 font-extrabold text-xs">
            v1.0.0 Pro
          </span>
        </div>

        {/* Content Card matching AboutAppActivity.java */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col items-center text-center gap-6"
        >
          <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-[#2E7D32] dark:text-emerald-400 flex items-center justify-center text-4xl shadow-inner">
            🌿
          </div>

          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              GreenRoute Eco Navigation
            </h2>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-1">
              Low-Carbon Route Planner & Emission Analytics
            </p>
          </div>

          <div className="w-full flex flex-col gap-3 text-xs sm:text-sm text-gray-700 dark:text-gray-300 text-left">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-gray-100 dark:border-zinc-700/50">
              <span className="font-bold text-gray-900 dark:text-white">App Version</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">1.0.0 (Build 1)</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-gray-100 dark:border-zinc-700/50">
              <span className="font-bold text-gray-900 dark:text-white">Lead Developer</span>
              <span className="font-semibold text-gray-700 dark:text-gray-300">T Ganesh Phanindra (AIDS, SSE)</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-gray-100 dark:border-zinc-700/50">
              <span className="font-bold text-gray-900 dark:text-white">Firebase Backend</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                Connected 🟢
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-gray-100 dark:border-zinc-700/50">
              <span className="font-bold text-gray-900 dark:text-white">Cloudinary Image Upload</span>
              <span className="font-semibold text-teal-600 dark:text-teal-400 flex items-center gap-1">
                Preset Active 🟢
              </span>
            </div>
          </div>

          <div className="w-full p-4 rounded-2xl bg-[#E8F5E9] dark:bg-emerald-950/70 text-[#2E7D32] dark:text-emerald-300 text-xs font-bold">
            © 2026 GreenRoute Inc. All rights reserved.
          </div>
        </motion.div>
      </main>

      <Navbar />
    </div>
  );
}
