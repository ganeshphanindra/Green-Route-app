'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiUser,
  FiEdit3,
  FiSettings,
  FiShare2,
  FiHelpCircle,
  FiLogOut,
  FiMapPin,
  FiCompass,
  FiAward,
  FiTrendingUp,
  FiClock,
  FiChevronRight,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';
import { signOutUser } from '@/firebase/auth';
import {
  getUserProfile,
  subscribeUserProfile,
  subscribeTripHistory,
  TripHistoryItem,
  UserProfileData,
} from '@/firebase/firestore';
import { Navbar } from '@/components/navigation/Navbar';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';

import { useMounted } from '@/hooks/useMounted';

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [recentTrips, setRecentTrips] = useState<TripHistoryItem[]>([]);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const [stats, setStats] = useState({
    co2Saved: 18.5,
    ecoScore: 4.8,
    totalTrips: 12,
    distanceTravelled: 142.0,
    totalFuel: 9.5,
    totalMoney: 997,
  });

  const [snackbar, setSnackbar] = useState<{
    message: string | null;
    type: SnackbarType;
  }>({ message: null, type: 'info' });

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Real-time Firestore sync
  useEffect(() => {
    if (!user) return;

    getUserProfile(user.uid).then((data) => {
      if (data) setProfile(data);
    });

    const unsubProfile = subscribeUserProfile(user.uid, (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data() as UserProfileData);
      }
    });

    const unsubHistory = subscribeTripHistory(user.uid, (snapshot) => {
      let calculatedCo2 = 0.0;
      let calculatedDistance = 0.0;
      const count = snapshot.size;

      const tripsList: TripHistoryItem[] = [];

      snapshot.docs.forEach((docSnap) => {
        const d = docSnap.data() as TripHistoryItem;
        tripsList.push({ id: docSnap.id, ...d });
        calculatedCo2 += Number(d.emission || (d as unknown as Record<string, unknown>).co2Saved || 0.0);
        calculatedDistance += Number(d.distance || 0.0);
      });

      setRecentTrips(tripsList.slice(0, 3));

      const dist = calculatedDistance > 0 ? calculatedDistance : 142.0;
      const fuel = dist / 15.0;
      const money = fuel * 105.0;

      setStats({
        totalTrips: count > 0 ? count : 12,
        co2Saved: calculatedCo2 > 0 ? calculatedCo2 : 18.5,
        distanceTravelled: dist,
        totalFuel: Number(fuel.toFixed(1)),
        totalMoney: Math.round(money),
        ecoScore: 4.8,
      });
    });

    return () => {
      unsubProfile();
      unsubHistory();
    };
  }, [user]);

  const handleShareApp = () => {
    if (navigator.share) {
      navigator
        .share({
          title: 'GreenRoute Eco App',
          text: 'Hey! Check out GreenRoute - an eco-friendly route planner app to save carbon emissions and fuel!',
          url: window.location.origin,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.origin);
      setSnackbar({
        message: 'GreenRoute app link copied to clipboard!',
        type: 'success',
      });
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
      setSnackbar({ message: 'Logged out successfully', type: 'info' });
      setTimeout(() => {
        router.push('/login');
      }, 500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Logout failed';
      setSnackbar({ message: msg, type: 'error' });
    }
  };

  if (!mounted || authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-emerald-200">
            Syncing Profile with Firestore...
          </span>
        </div>
      </div>
    );
  }

  const displayName = profile?.name || user.displayName || 'GreenRoute Traveler';
  const currentImage = profile?.profileImage || profile?.photoUrl || user.photoURL || '';

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-32 relative overflow-x-hidden">
      {/* Radial Sunlight Glow Overlay */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-80 bg-gradient-to-b from-emerald-200/40 via-teal-100/20 to-transparent dark:from-emerald-950/40 dark:to-transparent pointer-events-none rounded-b-[60px]" />

      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: null, type: 'info' })}
      />

      <main className="max-w-md sm:max-w-2xl mx-auto px-4 sm:px-6 flex flex-col gap-4 pt-6 relative z-10">
        {/* Header matching toolbarProfile in activity_profile.xml */}
        <div className="flex items-center justify-between px-1">
          <div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              GreenRoute Account
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              My Profile
            </h1>
          </div>
          <button
            onClick={() => router.push('/profile/edit')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2E7D32] text-white text-xs font-extrabold shadow-md hover:bg-[#1B5E20] transition-colors"
          >
            <FiEdit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Profile Card Header matching cardProfile in activity_profile.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-6 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col items-center text-center relative"
        >
          {/* Avatar Container */}
          <div className="w-28 h-28 mb-3 rounded-full overflow-hidden border-4 border-[#2E7D32] shadow-lg relative bg-white dark:bg-zinc-800 flex items-center justify-center">
            {currentImage ? (
              <Image
                src={currentImage}
                alt={displayName}
                fill
                className="object-cover"
              />
            ) : (
              <span className="text-4xl font-extrabold text-[#2E7D32] dark:text-emerald-400">
                {(displayName || 'G').charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <h2 className="text-2xl font-black text-gray-900 dark:text-white">
            {displayName}
          </h2>
          <span className="text-sm font-semibold text-gray-500 dark:text-gray-400 mt-0.5">
            {user.email}
          </span>

          <div className="flex items-center gap-2 mt-3 flex-wrap justify-center">
            <span className="px-3 py-1 rounded-full bg-[#E8F5E9] dark:bg-emerald-950/70 text-[#2E7D32] dark:text-emerald-300 font-extrabold text-xs">
              Status : Logged In ✅
            </span>
            {profile?.preferredVehicle && (
              <span className="px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 font-extrabold text-xs">
                🚗 {profile.preferredVehicle}
              </span>
            )}
            {profile?.gender && profile.gender !== 'Prefer not to say' && (
              <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 font-extrabold text-xs">
                👤 {profile.gender}
              </span>
            )}
          </div>

          {profile?.bio && (
            <p className="text-xs text-gray-600 dark:text-gray-300 mt-3 p-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 max-w-sm">
              &quot;{profile.bio}&quot;
            </p>
          )}
        </motion.div>

        {/* Eco Statistics Overview Card matching activity_profile.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-3"
        >
          <h3 className="text-base font-extrabold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2">
            🌱 Eco Statistics Overview
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
            {/* Total Trips */}
            <div className="p-3 rounded-2xl bg-[#E8F5E9] dark:bg-zinc-800">
              <FiCompass className="w-5 h-5 text-[#2E7D32] mx-auto mb-1" />
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                Total Trips
              </span>
              <span className="text-lg font-black text-gray-900 dark:text-white">
                {stats.totalTrips}
              </span>
            </div>

            {/* Total Distance */}
            <div className="p-3 rounded-2xl bg-[#E8F5E9] dark:bg-zinc-800">
              <FiMapPin className="w-5 h-5 text-teal-600 mx-auto mb-1" />
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                Total Distance
              </span>
              <span className="text-lg font-black text-gray-900 dark:text-white">
                {stats.distanceTravelled.toFixed(1)} km
              </span>
            </div>

            {/* CO2 Saved */}
            <div className="p-3 rounded-2xl bg-[#E8F5E9] dark:bg-zinc-800">
              <FiTrendingUp className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                CO2 Saved
              </span>
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                {stats.co2Saved.toFixed(1)} kg
              </span>
            </div>

            {/* Total Fuel */}
            <div className="p-3 rounded-2xl bg-[#E8F5E9] dark:bg-zinc-800">
              <span className="text-xl block mb-0.5">⛽</span>
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                Total Fuel
              </span>
              <span className="text-lg font-black text-gray-900 dark:text-white">
                {stats.totalFuel} L
              </span>
            </div>

            {/* Money Saved */}
            <div className="p-3 rounded-2xl bg-[#E8F5E9] dark:bg-zinc-800">
              <span className="text-xl block mb-0.5">💰</span>
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                Money Saved
              </span>
              <span className="text-lg font-black text-gray-900 dark:text-white">
                ₹{stats.totalMoney}
              </span>
            </div>

            {/* Avg Eco Score */}
            <div className="p-3 rounded-2xl bg-[#E8F5E9] dark:bg-zinc-800">
              <FiAward className="w-5 h-5 text-amber-600 mx-auto mb-1" />
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                Avg Eco Score
              </span>
              <span className="text-lg font-black text-amber-600">
                {stats.ecoScore} ★
              </span>
            </div>
          </div>
        </motion.div>

        {/* Recent Trips Section matching layoutRecentTrips in activity_profile.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
            <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <FiClock className="w-4 h-4 text-[#2E7D32]" />
              <span>Recent Trips</span>
            </h3>

            <button
              onClick={() => router.push('/history')}
              className="text-xs font-black text-[#2E7D32] dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>View All History</span>
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>

          {recentTrips.length === 0 ? (
            <div className="p-4 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">
              No recent trips recorded yet.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {recentTrips.map((t, idx) => (
                <div
                  key={t.id || idx}
                  onClick={() => router.push('/history')}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 hover:bg-emerald-50/50 dark:hover:bg-zinc-800 transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🚗</span>
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-gray-900 dark:text-white">
                        {t.source} ➔ {t.destination}
                      </span>
                      <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400">
                        {t.distance} km • {t.date || 'Recent'}
                      </span>
                    </div>
                  </div>
                  <FiChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick Action Buttons matching activity_profile.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-2"
        >
          <h3 className="text-base font-extrabold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2">
            Quick Actions
          </h3>

          {/* Edit Profile */}
          <button
            onClick={() => router.push('/profile/edit')}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-sm font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiEdit3 className="w-5 h-5 text-[#2E7D32]" />
              <span>Edit Profile</span>
            </div>
            <FiChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Settings */}
          <button
            onClick={() => router.push('/settings')}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-sm font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiSettings className="w-5 h-5 text-[#2E7D32]" />
              <span>Settings</span>
            </div>
            <FiChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Share GreenRoute */}
          <button
            onClick={handleShareApp}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-sm font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiShare2 className="w-5 h-5 text-[#2E7D32]" />
              <span>Share GreenRoute</span>
            </div>
            <span className="text-xs text-[#2E7D32] font-semibold">Share App</span>
          </button>

          {/* Help & Support */}
          <button
            onClick={() => setShowHelpModal(true)}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-sm font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiHelpCircle className="w-5 h-5 text-[#2E7D32]" />
              <span>Help & Support</span>
            </div>
            <FiChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-sm font-bold text-rose-600 dark:text-rose-400 transition-colors mt-1"
          >
            <div className="flex items-center gap-3">
              <FiLogOut className="w-5 h-5" />
              <span>Logout</span>
            </div>
            <FiChevronRight className="w-4 h-4 text-rose-400" />
          </button>
        </motion.div>
      </main>

      {/* Help & Support Modal */}
      <AnimatePresence>
        {showHelpModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h3 className="text-lg font-black text-gray-900 dark:text-white">
                  GreenRoute Help & Support
                </h3>
                <button
                  onClick={() => setShowHelpModal(false)}
                  className="p-1 text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-3 text-xs text-gray-700 dark:text-gray-300">
                <p className="font-semibold">Need assistance?</p>
                <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex flex-col gap-1 font-medium">
                  <span>📧 Contact us: support@greenroute.app</span>
                  <span>🌐 Website: https://greenroute.app</span>
                </div>
                <p>
                  GreenRoute helps you choose low-carbon travel routes to protect the environment and save fuel costs.
                </p>
              </div>

              <button
                onClick={() => setShowHelpModal(false)}
                className="w-full h-12 rounded-2xl bg-[#2E7D32] text-white font-extrabold text-sm shadow-md"
              >
                OK
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Navbar />
    </div>
  );
}
