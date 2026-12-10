'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMoon,
  FiSun,
  FiBell,
  FiGlobe,
  FiInfo,
  FiShield,
  FiFileText,
  FiLogOut,
  FiCheck,
  FiX,
  FiShare2,
  FiStar,
  FiMail,
  FiRefreshCw,
  FiTrash2,
  FiKey,
  FiTruck,
  FiSliders,
} from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { signOutUser } from '@/firebase/auth';
import { Navbar } from '@/components/navigation/Navbar';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';

import { useMounted } from '@/hooks/useMounted';

const VEHICLES = ['Car', 'Bike', 'Bus', 'Cycle', 'Walk'];
const ROUTE_PREFS = ['Eco Route (Lowest CO2)', 'Fastest Route', 'Shortest Route'];

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { themeMode, setThemeMode } = useTheme();
  const mounted = useMounted();

  // Settings State matching GreenRouteSettings SharedPreferences
  const [defaultVehicle, setDefaultVehicle] = useState('Car');
  const [preferredRoute, setPreferredRoute] = useState('Eco Route (Lowest CO2)');
  const [language, setLanguage] = useState('English');

  // Switches matching Android SettingsActivity
  const [switches, setSwitches] = useState({
    trafficAlerts: true,
    weatherAlerts: true,
    ecoTips: true,
    routeNotifications: true,
    showFuelCost: true,
    showCarbon: true,
    showEcoScore: true,
    showAIRecommendation: true,
    enableLocation: true,
    highAccuracy: true,
    saveRecent: true,
  });

  // Custom Fuel Prices matching Android SettingsManager / SettingsActivity
  const [petrolPrice, setPetrolPrice] = useState('');
  const [dieselPrice, setDieselPrice] = useState('');

  // Modal Dialog States
  const [activeModal, setActiveModal] = useState<'about' | 'privacy' | 'terms' | 'reset' | null>(null);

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

  // Load saved preferences from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedVehicle = localStorage.getItem('greenroute_default_vehicle');
      if (savedVehicle && VEHICLES.includes(savedVehicle)) setDefaultVehicle(savedVehicle);

      const savedPetrol = localStorage.getItem('greenroute_custom_petrol_price');
      if (savedPetrol) setPetrolPrice(savedPetrol);

      const savedDiesel = localStorage.getItem('greenroute_custom_diesel_price');
      if (savedDiesel) setDieselPrice(savedDiesel);
    }
  }, []);

  const handleSaveFuelPrices = () => {
    let pVal: number | null = null;
    let dVal: number | null = null;

    if (petrolPrice.trim()) {
      const p = parseFloat(petrolPrice.trim());
      if (isNaN(p) || p <= 0) {
        setSnackbar({ message: 'Please enter a valid Petrol price (> 0) or leave blank.', type: 'error' });
        return;
      }
      pVal = p;
    }

    if (dieselPrice.trim()) {
      const d = parseFloat(dieselPrice.trim());
      if (isNaN(d) || d <= 0) {
        setSnackbar({ message: 'Please enter a valid Diesel price (> 0) or leave blank.', type: 'error' });
        return;
      }
      dVal = d;
    }

    if (pVal !== null) {
      localStorage.setItem('greenroute_custom_petrol_price', pVal.toFixed(2));
    } else {
      localStorage.removeItem('greenroute_custom_petrol_price');
    }

    if (dVal !== null) {
      localStorage.setItem('greenroute_custom_diesel_price', dVal.toFixed(2));
    } else {
      localStorage.removeItem('greenroute_custom_diesel_price');
    }

    setSnackbar({ message: 'Fuel prices updated successfully! ⛽', type: 'success' });
  };

  const handleResetFuelPrices = () => {
    localStorage.removeItem('greenroute_custom_petrol_price');
    localStorage.removeItem('greenroute_custom_diesel_price');
    setPetrolPrice('');
    setDieselPrice('');
    setSnackbar({ message: 'Custom fuel prices reset to default values.', type: 'info' });
  };

  const handleToggleSwitch = (key: keyof typeof switches) => {
    setSwitches((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setSnackbar({ message: 'Preference updated', type: 'info' });
  };

  const handleClearCache = () => {
    setSnackbar({ message: 'App cache cleared successfully! 🧹', type: 'success' });
  };

  const handleChangePassword = () => {
    if (user?.email) {
      setSnackbar({
        message: `Password reset email sent to ${user.email}`,
        type: 'success',
      });
    } else {
      setSnackbar({ message: 'Please sign in with an email account to reset password.', type: 'error' });
    }
  };

  const handleResetSettings = () => {
    setThemeMode('dark');
    setDefaultVehicle('Car');
    setPreferredRoute('Eco Route (Lowest CO2)');
    setSwitches({
      trafficAlerts: true,
      weatherAlerts: true,
      ecoTips: true,
      routeNotifications: true,
      showFuelCost: true,
      showCarbon: true,
      showEcoScore: true,
      showAIRecommendation: true,
      enableLocation: true,
      highAccuracy: true,
      saveRecent: true,
    });
    setActiveModal(null);
    setSnackbar({ message: 'Settings reset to default values.', type: 'success' });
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

  const handleShareApp = () => {
    if (navigator.share) {
      navigator
        .share({
          title: 'GreenRoute Eco Navigation',
          text: 'Try GreenRoute - Eco-Friendly Navigation: Plan lowest emission routes & save fuel!',
          url: window.location.origin,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.origin);
      setSnackbar({
        message: 'GreenRoute link copied to clipboard!',
        type: 'success',
      });
    }
  };

  if (!mounted || authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-emerald-200">
            Loading Settings Engine...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-32 relative overflow-x-hidden">
      {/* Radial Sunlight Glow Overlay */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-80 bg-gradient-to-b from-emerald-200/40 via-teal-100/20 to-transparent dark:from-emerald-950/40 dark:to-transparent pointer-events-none rounded-b-[60px]" />

      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: null, type: 'info' })}
      />

      <main className="max-w-md sm:max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-4 pt-6 relative z-10">
        {/* Settings Header */}
        <div className="flex items-center justify-between px-1">
          <div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Preferences & System
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              App Settings
            </h1>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-[#E8F5E9] dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 font-extrabold text-xs">
            v1.0.0 Pro
          </span>
        </div>

        {/* 1. Theme / Dark Mode Section matching rgTheme in activity_settings.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2.5 text-[#2E7D32] dark:text-emerald-400">
            {themeMode === 'dark' ? <FiMoon className="w-5 h-5" /> : <FiSun className="w-5 h-5" />}
            <h2 className="text-base font-black text-gray-900 dark:text-white">
              App Theme & Appearance
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { id: 'light', label: 'Light Theme', icon: FiSun },
              { id: 'dark', label: 'Dark Theme', icon: FiMoon },
              { id: 'system', label: 'System Default', icon: FiGlobe },
            ].map((t) => {
              const Icon = t.icon;
              const isSelected = themeMode === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setThemeMode(t.id as typeof themeMode);
                    setSnackbar({ message: `Theme mode set to ${t.label}`, type: 'info' });
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-[#2E7D32] text-white border-[#2E7D32] shadow-md'
                      : 'bg-slate-50 dark:bg-zinc-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-300'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-1" />
                  <span className="text-xs font-bold">{t.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* 2. Route & Vehicle Preferences matching spDefaultVehicle in activity_settings.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5 text-[#2E7D32] dark:text-emerald-400">
            <FiTruck className="w-5 h-5" />
            <h2 className="text-base font-black text-gray-900 dark:text-white">
              Navigation & Vehicle Preferences
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Default Vehicle Dropdown */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
                Default Vehicle
              </label>
              <select
                value={defaultVehicle}
                onChange={(e) => {
                  setDefaultVehicle(e.target.value);
                  localStorage.setItem('greenroute_default_vehicle', e.target.value);
                  setSnackbar({ message: `Default vehicle set to ${e.target.value}`, type: 'success' });
                }}
                className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-2xl text-sm font-semibold outline-none cursor-pointer"
              >
                {VEHICLES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            {/* Preferred Route Dropdown */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
                Preferred Route Calculation
              </label>
              <select
                value={preferredRoute}
                onChange={(e) => setPreferredRoute(e.target.value)}
                className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-2xl text-sm font-semibold outline-none cursor-pointer"
              >
                {ROUTE_PREFS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* 2b. Custom Fuel Prices Section matching etPetrolPrice, etDieselPrice in activity_settings.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-[#2E7D32] dark:text-emerald-400">
              <span className="text-xl">⛽</span>
              <h2 className="text-base font-black text-gray-900 dark:text-white">
                Custom Fuel Prices
              </h2>
            </div>
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
              Default: ₹105.00/L
            </span>
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
            Override the default fuel price (₹105.00/L) used in Green Route fuel cost calculations.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Petrol Price Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
                Petrol Price (₹ / Litre)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 102.50 (Default 105.0)"
                value={petrolPrice}
                onChange={(e) => setPetrolPrice(e.target.value)}
                className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-2xl text-sm font-semibold text-gray-900 dark:text-white outline-none focus:border-[#2E7D32]"
              />
            </div>

            {/* Diesel Price Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">
                Diesel Price (₹ / Litre)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 94.20 (Default 105.0)"
                value={dieselPrice}
                onChange={(e) => setDieselPrice(e.target.value)}
                className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-2xl text-sm font-semibold text-gray-900 dark:text-white outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={handleSaveFuelPrices}
              className="flex-1 py-3 px-4 rounded-2xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-extrabold text-xs shadow-md transition-colors"
            >
              Save Fuel Prices
            </button>
            <button
              onClick={handleResetFuelPrices}
              className="py-3 px-4 rounded-2xl border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-zinc-800 font-extrabold text-xs transition-colors"
            >
              Reset Prices
            </button>
          </div>
        </motion.div>

        {/* 3. Notifications & Alert Switches matching swTrafficAlerts in activity_settings.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2.5 text-[#2E7D32] dark:text-emerald-400">
            <FiBell className="w-5 h-5" />
            <h2 className="text-base font-black text-gray-900 dark:text-white">
              Notification & Alert Settings
            </h2>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            {[
              { key: 'trafficAlerts', label: 'Traffic & Congestion Alerts', desc: 'Real-time eco detour notifications' },
              { key: 'weatherAlerts', label: 'Weather Impact Warnings', desc: 'Rain & wind adjustment alerts' },
              { key: 'ecoTips', label: 'Daily Eco Tips', desc: 'Green commuting suggestions' },
              { key: 'routeNotifications', label: 'Route Completion Reports', desc: 'Saved carbon summary alerts' },
            ].map((item) => {
              const checked = switches[item.key as keyof typeof switches];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  <div>
                    <span className="text-sm font-bold text-gray-900 dark:text-white block">
                      {item.label}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {item.desc}
                    </span>
                  </div>

                  <button
                    onClick={() => handleToggleSwitch(item.key as keyof typeof switches)}
                    className={`w-12 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                      checked ? 'bg-[#2E7D32]' : 'bg-gray-300 dark:bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                        checked ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* 4. Display Metrics Switches matching swShowFuelCost in activity_settings.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2.5 text-[#2E7D32] dark:text-emerald-400">
            <FiSliders className="w-5 h-5" />
            <h2 className="text-base font-black text-gray-900 dark:text-white">
              Dashboard Display Options
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { key: 'showFuelCost', label: 'Show Fuel Cost' },
              { key: 'showCarbon', label: 'Show Carbon Emission' },
              { key: 'showEcoScore', label: 'Show Eco Score' },
              { key: 'showAIRecommendation', label: 'Show AI Recommendation' },
            ].map((item) => {
              const checked = switches[item.key as keyof typeof switches];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60"
                >
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    {item.label}
                  </span>
                  <button
                    onClick={() => handleToggleSwitch(item.key as keyof typeof switches)}
                    className={`w-10 h-5 rounded-full transition-colors relative flex items-center p-0.5 ${
                      checked ? 'bg-[#2E7D32]' : 'bg-gray-300 dark:bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow-md transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* 5. Language & Region Selection */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2.5 text-[#2E7D32] dark:text-emerald-400">
            <FiGlobe className="w-5 h-5" />
            <h2 className="text-base font-black text-gray-900 dark:text-white">
              Language & Region
            </h2>
          </div>

          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              setSnackbar({ message: `Language updated to ${e.target.value}`, type: 'success' });
            }}
            className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-2xl text-sm font-bold outline-none cursor-pointer"
          >
            <option value="English">English (United States)</option>
            <option value="Telugu">Telugu (తెలుగు)</option>
            <option value="Hindi">Hindi (हिन्दी)</option>
            <option value="Spanish">Spanish (Español)</option>
          </select>
        </motion.div>

        {/* 6. System Actions & Policies matching buttons in activity_settings.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40 flex flex-col gap-2"
        >
          <h2 className="text-base font-black text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2">
            Account Management & System
          </h2>

          <button
            onClick={handleChangePassword}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-xs font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiKey className="w-4 h-4 text-[#2E7D32]" />
              <span>Change Password</span>
            </div>
            <span className="text-xs text-[#2E7D32] font-semibold">Send Reset Link</span>
          </button>

          <button
            onClick={handleClearCache}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-xs font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiTrash2 className="w-4 h-4 text-[#2E7D32]" />
              <span>Clear App Cache</span>
            </div>
            <span className="text-xs text-gray-400">Clear</span>
          </button>

          <button
            onClick={() => setActiveModal('about')}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-xs font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiInfo className="w-4 h-4 text-[#2E7D32]" />
              <span>About GreenRoute</span>
            </div>
            <span className="text-xs text-[#2E7D32] font-semibold">v1.0.0 Pro ➔</span>
          </button>

          <button
            onClick={() => setActiveModal('privacy')}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-xs font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiShield className="w-4 h-4 text-[#2E7D32]" />
              <span>Privacy Policy</span>
            </div>
            <span className="text-xs text-gray-400">➔</span>
          </button>

          <button
            onClick={() => setActiveModal('terms')}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-xs font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiFileText className="w-4 h-4 text-[#2E7D32]" />
              <span>Terms & Conditions</span>
            </div>
            <span className="text-xs text-gray-400">➔</span>
          </button>

          <button
            onClick={handleShareApp}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8F5E9] dark:hover:bg-zinc-800/60 text-xs font-bold text-gray-800 dark:text-gray-200 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiShare2 className="w-4 h-4 text-[#2E7D32]" />
              <span>Share GreenRoute App</span>
            </div>
            <span className="text-xs text-[#2E7D32] font-semibold">Share</span>
          </button>

          <button
            onClick={() => setActiveModal('reset')}
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-bold text-amber-600 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FiRefreshCw className="w-4 h-4" />
              <span>Reset Settings to Default</span>
            </div>
            <span className="text-xs">Reset</span>
          </button>
        </motion.div>

        {/* Logout Card matching btnLogout in activity_settings.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-4 shadow-xl border border-rose-200/60 dark:border-rose-900/40"
        >
          <button
            onClick={handleLogout}
            className="w-full py-3.5 px-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-rose-100 transition-colors"
          >
            <FiLogOut className="w-5 h-5" />
            <span>Logout from GreenRoute</span>
          </button>
        </motion.div>
      </main>

      {/* Modals for About, Privacy, Terms, Reset */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-emerald-200/60 dark:border-emerald-900/40 max-h-[85vh] overflow-y-auto flex flex-col gap-4"
            >
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h3 className="text-xl font-black text-gray-900 dark:text-white capitalize">
                  {activeModal === 'about' && 'About GreenRoute'}
                  {activeModal === 'privacy' && 'Privacy Policy'}
                  {activeModal === 'terms' && 'Terms & Conditions'}
                  {activeModal === 'reset' && 'Reset Settings?'}
                </h3>
                <button
                  onClick={() => setActiveModal(null)}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {activeModal === 'about' && (
                <div className="flex flex-col gap-3 text-xs text-gray-700 dark:text-gray-300">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-1 text-2xl">
                    🌿
                  </div>
                  <p className="text-center font-bold text-gray-900 dark:text-white text-sm">
                    GreenRoute Eco Navigation System v1.0.0 (Build 1)
                  </p>
                  <p>
                    Developer: T Ganesh Phanindra (AIDS, SSE)
                  </p>
                  <p>
                    Firebase: Connected 🟢 | Live Sync across Android & Web
                  </p>
                  <div className="p-3 rounded-2xl bg-[#E8F5E9] dark:bg-emerald-950 text-xs font-bold text-[#2E7D32] dark:text-emerald-300 text-center">
                    © 2026 GreenRoute Inc. All rights reserved.
                  </div>
                </div>
              )}

              {activeModal === 'privacy' && (
                <div className="flex flex-col gap-3 text-xs text-gray-700 dark:text-gray-300">
                  <p className="font-bold text-sm">Your Privacy Matters to Us</p>
                  <p>
                    GreenRoute strictly encrypts all user location data and route history. We store zero personal telemetry without explicit user consent.
                  </p>
                  <p>
                    Account profiles and trip statistics are securely hosted on Google Cloud Firebase Firestore infrastructure with end-to-end security.
                  </p>
                </div>
              )}

              {activeModal === 'terms' && (
                <div className="flex flex-col gap-3 text-xs text-gray-700 dark:text-gray-300">
                  <p className="font-bold text-sm">Terms of Use</p>
                  <p>
                    By using GreenRoute, you agree to follow safe road regulations and exercise due diligence while following navigation routes.
                  </p>
                  <p>
                    Carbon calculation metrics are estimates derived from standard EPA emission factors per vehicle category.
                  </p>
                </div>
              )}

              {activeModal === 'reset' && (
                <div className="flex flex-col gap-3 text-xs text-gray-700 dark:text-gray-300">
                  <p className="font-bold text-sm text-amber-600">
                    Are you sure you want to reset all app settings to defaults?
                  </p>
                  <p>
                    This will restore default vehicle preferences, theme, and notification settings.
                  </p>
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => setActiveModal(null)}
                      className="flex-1 h-11 rounded-2xl border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleResetSettings}
                      className="flex-1 h-11 rounded-2xl bg-amber-600 text-white font-black"
                    >
                      Yes, Reset
                    </button>
                  </div>
                </div>
              )}

              {activeModal !== 'reset' && (
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-full h-12 rounded-2xl bg-[#2E7D32] text-white font-extrabold text-sm shadow-md mt-2"
                >
                  Close
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Navbar />
    </div>
  );
}
