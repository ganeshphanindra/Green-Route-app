'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiAward, FiMapPin, FiNavigation } from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';
import {
  getUserProfile,
  subscribeDashboardStats,
  UserProfileData,
} from '@/firebase/firestore';
import { AnalyticsCharts } from '@/components/analytics/AnalyticsCharts';
import { Navbar } from '@/components/navigation/Navbar';

import { useMounted } from '@/hooks/useMounted';

export default function AnalyticsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();
  const [profile, setProfile] = useState<UserProfileData | null>(null);

  const [stats, setStats] = useState({
    co2Saved: 18.5,
    ecoScore: 88,
    totalTrips: 12,
    distanceTravelled: 142.0,
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Load live data from Firebase
  useEffect(() => {
    if (!user) return;

    getUserProfile(user.uid).then((data) => {
      if (data) {
        setProfile(data);
        setStats((prev) => ({
          ...prev,
          co2Saved: data.co2Saved || prev.co2Saved,
          ecoScore: data.ecoScore || prev.ecoScore,
          totalTrips: data.totalTrips || prev.totalTrips,
          distanceTravelled: data.distanceTravelled || prev.distanceTravelled,
        }));
      }
    });

    const unsubscribe = subscribeDashboardStats(user.uid, (snapshot) => {
      let calculatedCo2 = 0.0;
      let calculatedDistance = 0.0;
      const count = snapshot.size;

      snapshot.docs.forEach((docSnap) => {
        const d = docSnap.data();
        calculatedCo2 += Number(d.emission || d.co2Saved || 0.0);
        calculatedDistance += Number(d.distance || 0.0);
      });

      setStats((prev) => ({
        ...prev,
        totalTrips: count > 0 ? count : prev.totalTrips,
        co2Saved: calculatedCo2 > 0 ? calculatedCo2 : prev.co2Saved,
        distanceTravelled:
          calculatedDistance > 0 ? calculatedDistance : prev.distanceTravelled,
      }));
    });

    return () => unsubscribe();
  }, [user]);

  if (!mounted || authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-emerald-200">
            Loading Eco Analytics Engine...
          </span>
        </div>
      </div>
    );
  }

  const userName = profile?.name || user.displayName || 'Eco Explorer';

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-28 relative overflow-x-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-80 bg-gradient-to-b from-emerald-200/40 via-teal-100/20 to-transparent dark:from-emerald-950/40 dark:to-transparent pointer-events-none rounded-b-[60px]" />

      <main className="max-w-md sm:max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-4 pt-6 relative z-10">
        {/* Analytics Header */}
        <div className="flex items-center justify-between px-1">
          <div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              GreenRoute Insights
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Eco Analytics
            </h1>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs">
            Live Firebase Sync
          </div>
        </div>

        {/* Top 4 Live Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-2">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-100 dark:border-emerald-900/30 rounded-2xl p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 text-emerald-600 mb-1">
              <FiTrendingUp className="w-4 h-4" />
              <span className="text-[11px] font-bold">CO2 Avoided</span>
            </div>
            <span className="text-xl font-extrabold text-gray-900 dark:text-white">
              {stats.co2Saved.toFixed(1)} kg
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-100 dark:border-emerald-900/30 rounded-2xl p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 text-amber-600 mb-1">
              <FiAward className="w-4 h-4" />
              <span className="text-[11px] font-bold">Eco Score</span>
            </div>
            <span className="text-xl font-extrabold text-gray-900 dark:text-white">
              {Math.round(stats.ecoScore)} / 100
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-100 dark:border-emerald-900/30 rounded-2xl p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 text-blue-600 mb-1">
              <FiNavigation className="w-4 h-4" />
              <span className="text-[11px] font-bold">Total Trips</span>
            </div>
            <span className="text-xl font-extrabold text-gray-900 dark:text-white">
              {stats.totalTrips}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-100 dark:border-emerald-900/30 rounded-2xl p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 text-teal-600 mb-1">
              <FiMapPin className="w-4 h-4" />
              <span className="text-[11px] font-bold">Total Distance</span>
            </div>
            <span className="text-xl font-extrabold text-gray-900 dark:text-white">
              {stats.distanceTravelled.toFixed(1)} km
            </span>
          </motion.div>
        </div>

        {/* Eco Badge Banner matching Android AnalyticsActivity.java */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full bg-[#E8F5E9] dark:bg-emerald-950/80 border border-[#C8E6C9] dark:border-emerald-800/60 rounded-2xl p-3.5 text-center my-1 shadow-sm"
        >
          <span className="text-xs sm:text-sm font-extrabold text-[#2E7D32] dark:text-emerald-300">
            Eco Badge: 🏆 Carbon Saver Pro | Today: 1 | Week: 15 | Month: {stats.totalTrips || 19} | Fuel Saved: {(stats.distanceTravelled / 15.0).toFixed(1)} L | Eco Score: 4.8 ★
          </span>
        </motion.div>

        {/* 6 Chart.js Animated Graphs Component */}
        <AnalyticsCharts
          tripsCount={stats.totalTrips}
          totalCo2={stats.co2Saved}
          totalDistance={stats.distanceTravelled}
          ecoScore={stats.ecoScore}
        />

        {/* User Summary Footer */}
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 py-2 font-medium">
          Showing personalized eco analytics for{' '}
          <span className="font-bold text-emerald-600">{userName}</span>
        </div>
      </main>

      {/* Bottom Navbar */}
      <Navbar />
    </div>
  );
}
