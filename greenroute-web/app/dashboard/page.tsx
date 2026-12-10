'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMapPin,
  FiNavigation,
  FiRepeat,
  FiCrosshair,
  FiClock,
  FiTrendingUp,
  FiDollarSign,
  FiDroplet,
  FiStar,
  FiChevronRight,
  FiMap,
} from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';
import { signOutUser } from '@/firebase/auth';
import {
  getUserProfile,
  subscribeUserProfile,
  saveTrip,
  UserProfileData,
} from '@/firebase/firestore';
import { calculateGreenRouteAsync, reverseGeocodeAsync, RouteCalculationResult } from '@/utils/routeCalculator';
import { Navbar } from '@/components/navigation/Navbar';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';
import { FloatingAIAssistant } from '@/components/ai/FloatingAIAssistant';
import { AiAssistantModal } from '@/components/ai/AiAssistantModal';

import { useMounted } from '@/hooks/useMounted';

const VEHICLES = ['Car', 'Bike', 'Bus', 'Cycle', 'Walk'];

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();
  const [profile, setProfile] = useState<UserProfileData | null>(null);

  // Form State
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('Bike');
  const [isCurrentLocation, setIsCurrentLocation] = useState(false);
  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lon: number } | undefined>();
  const [isCalculating, setIsCalculating] = useState(false);

  // Route Calculation Result
  const [routeSummary, setRouteSummary] = useState<RouteCalculationResult | null>(null);

  // Floating AI Assistant Modal State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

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

  // Load & listen for user profile from Firestore
  useEffect(() => {
    if (!user) return;

    getUserProfile(user.uid).then((data) => {
      if (data) {
        setProfile(data);
      }
    });

    const unsubProfile = subscribeUserProfile(user.uid, (docSnap) => {
      if (docSnap.exists()) {
        const updated = docSnap.data() as UserProfileData;
        setProfile(updated);
      }
    });

    return () => unsubProfile();
  }, [user]);

  // Dynamic route recalculation when vehicle changes or inputs are settled after initial route calculation
  useEffect(() => {
    const trimmedSource = source.trim();
    const trimmedDest = destination.trim();

    if (!trimmedSource || !trimmedDest) return;
    if (trimmedSource.length < 3 || trimmedDest.length < 3) return;
    if (trimmedSource.toLowerCase() === trimmedDest.toLowerCase()) return;

    // Only auto-recalculate if a route was already calculated (routeSummary !== null)
    // to prevent calling geocoding prematurely while user is still typing initial draft inputs.
    if (!routeSummary) return;

    const timer = setTimeout(async () => {
      try {
        const result = await calculateGreenRouteAsync(
          source,
          destination,
          selectedVehicle,
          isCurrentLocation ? currentCoords : undefined
        );
        setRouteSummary(result);
      } catch {
        // Silent catch for live recalculation
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [source, destination, selectedVehicle, isCurrentLocation, currentCoords, routeSummary]);


  // Handle Current Location fetch via Browser Geolocation API
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setSnackbar({
        message: 'Geolocation services are not supported by your browser.',
        type: 'error',
      });
      return;
    }

    setSnackbar({ message: '📍 Resolving current location address...', type: 'info' });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCurrentCoords({ lat, lon });
        setIsCurrentLocation(true);
        try {
          const placeName = await reverseGeocodeAsync(lat, lon);
          setSource(placeName);
          setSnackbar({
            message: `📍 Location set to: ${placeName}`,
            type: 'success',
          });
        } catch {
          setSource(`Current Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
          setSnackbar({
            message: '📍 Location set to GPS coordinates.',
            type: 'info',
          });
        }
      },
      () => {
        setSource('Current Location');
        setIsCurrentLocation(true);
        setSnackbar({
          message: '📍 Location set to Current Location.',
          type: 'info',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Swap Locations handler
  const handleSwap = () => {
    const src = source;
    const dest = destination;
    setSource(dest);
    setDestination(src);
    setIsCurrentLocation(false);
  };

  // Find Green Route calculation handler
  const handleFindGreenRoute = async () => {
    if (!source.trim() && !destination.trim()) {
      setSnackbar({
        message: 'Please enter both starting location and destination.',
        type: 'error',
      });
      return;
    }
    if (!source.trim()) {
      setSnackbar({
        message: 'Please enter or select your starting location.',
        type: 'error',
      });
      return;
    }
    if (!destination.trim()) {
      setSnackbar({
        message: 'Please enter or select your destination.',
        type: 'error',
      });
      return;
    }
    if (source.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setSnackbar({
        message: 'Starting point and destination cannot be the same.',
        type: 'error',
      });
      return;
    }

    setIsCalculating(true);

    try {
      console.log('[GREENROUTE DEBUG] Starting Find Green Route calculation for:', {
        source,
        destination,
        selectedVehicle,
        isCurrentLocation,
      });

      const result = await calculateGreenRouteAsync(
        source,
        destination,
        selectedVehicle,
        isCurrentLocation ? currentCoords : undefined
      );

      console.log('[GREENROUTE DEBUG] Final route calculation result:', result);
      setRouteSummary(result);

      setSnackbar({
        message: `🌱 Green Route calculated! Distance: ${result.distanceText}, Duration: ${result.durationText}`,
        type: 'success',
      });

      // Save route to Firestore trip history for instant sync with Android
      if (user) {
        try {
          await saveTrip({
            userId: user.uid,
            name: profile?.name || user.displayName || 'Eco Traveler',
            email: user.email || '',
            source: result.source,
            destination: result.destination,
            vehicle: result.vehicle,
            distance: result.distanceKm,
            duration: result.durationText,
            fuel: result.fuelUsedLiters,
            cost: result.fuelCostRupees,
            emission: result.emissionKg,
            recommendation: result.recommendation,
            date: new Date().toLocaleDateString('en-GB'),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now(),
          });
        } catch (e: any) {
          console.warn('[GREENROUTE DEBUG] Firestore save error (non-blocking):', e?.message || e);
        }
      }
    } catch (err: any) {
      console.error('[GREENROUTE ROUTE ERROR]', {
        stage: 'handleFindGreenRoute',
        message: err?.message || err,
        error: err,
      });
      const errorMsg = err?.message || '';
      const userMsg =
        errorMsg.includes('Unable to resolve') || errorMsg.includes('Location not found')
          ? 'Location not found. Please enter a nearby town, city, or landmark.'
          : 'Unable to calculate route. Please check the locations and try again.';
      setSnackbar({
        message: userMsg,
        type: 'error',
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const handleOpenGoogleMaps = () => {
    if (!source.trim() || !destination.trim()) {
      setSnackbar({ message: 'Please enter Source and Destination', type: 'error' });
      return;
    }
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      source
    )}&destination=${encodeURIComponent(destination)}`;
    window.open(url, '_blank');
  };

  if (!mounted || authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-emerald-200">
            Syncing GreenRoute Dashboard Engine...
          </span>
        </div>
      </div>
    );
  }

  const displayName =
    profile?.name || user.displayName || (user.email ? user.email.split('@')[0] : 'Ganesh');

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-32 relative overflow-x-hidden">
      {/* Radial Sunlight Glow Overlay matching activity_dashboard.xml */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-72 bg-gradient-to-b from-emerald-200/40 via-teal-100/20 to-transparent dark:from-emerald-950/40 dark:to-transparent pointer-events-none rounded-b-[60px]" />

      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: null, type: 'info' })}
      />

      <main className="max-w-md sm:max-w-xl mx-auto px-4 sm:px-6 flex flex-col gap-4 relative z-10 pt-4">
        {/* 1. Official GreenRoute Logo & App Branding */}
        <motion.div
          initial={{ y: -15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col items-center text-center mt-2"
        >
          <Image
            src="/logo.png"
            alt="GreenRoute Logo"
            width={80}
            height={80}
            className="w-20 h-20 object-contain mb-2 drop-shadow-md"
            priority
          />

          <h1 className="text-xl sm:text-2xl font-black text-[#3B4B74] dark:text-emerald-400 tracking-tight">
            GreenRoute
          </h1>

          <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mt-0.5">
            AI Powered Eco-Friendly Navigation
          </p>
        </motion.div>

        {/* 2. Greeting & Smart Eco Navigation Section matching layoutGreeting in activity_dashboard.xml */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col gap-1 px-1"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
              👋 Smart Eco Navigation
            </h2>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
              {displayName}
            </span>
          </div>

          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
            Plan your journey with intelligent, eco-friendly routing.
          </p>

          {/* Use Current Location Button matching btnCurrentLocation */}
          <div className="flex justify-end mt-1">
            <button
              onClick={handleGetCurrentLocation}
              className="px-3.5 py-2 rounded-full bg-[#E2F4E5] dark:bg-emerald-950/80 text-[#2E7D32] dark:text-emerald-300 font-extrabold text-xs flex items-center gap-1.5 hover:bg-emerald-200 transition-colors shadow-sm"
            >
              <FiCrosshair className="w-3.5 h-3.5 text-[#2E7D32] dark:text-emerald-300" />
              <span>Use Current Location</span>
            </button>
          </div>
        </motion.div>

        {/* 3. From / To Search Card matching cardSearch in activity_dashboard.xml */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="bg-[#F0F3FA] dark:bg-zinc-900/95 rounded-[24px] p-5 shadow-lg border border-[#E2E8F0] dark:border-emerald-900/40 flex items-center justify-between gap-3 relative"
        >
          <div className="flex-1 flex flex-col gap-3">
            {/* From Input - NO unwanted helper text! */}
            <div className="flex items-center gap-3">
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 flex-shrink-0" />
              <div className="flex-1 flex flex-col">
                <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  From
                </label>
                <input
                  type="text"
                  value={source}
                  onChange={(e) => {
                    setSource(e.target.value);
                    setIsCurrentLocation(false);
                    setCurrentCoords(undefined);
                  }}
                  placeholder="Enter starting location"
                  className="w-full bg-transparent text-sm font-extrabold text-gray-900 dark:text-white outline-none border-b border-gray-300 dark:border-zinc-700 pb-1"
                />
              </div>
            </div>

            {/* Connecting Vertical Line */}
            <div className="w-[1.5dp] h-4 bg-gray-300 dark:bg-zinc-700 ml-1.5 -my-1" />

            {/* To Input - NO unwanted helper text! */}
            <div className="flex items-center gap-3">
              <span className="w-3.5 h-3.5 rounded-full bg-rose-500 flex-shrink-0" />
              <div className="flex-1 flex flex-col">
                <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  To
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Enter destination"
                  className="w-full bg-transparent text-sm font-extrabold text-gray-900 dark:text-white outline-none border-b border-gray-300 dark:border-zinc-700 pb-1"
                />
              </div>
            </div>
          </div>

          {/* Swap Button matching btnSwap */}
          <button
            onClick={handleSwap}
            className="p-3 rounded-full bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-zinc-700 transition-all shadow-md active:scale-95 flex-shrink-0"
            title="Swap Locations"
          >
            <FiRepeat className="w-5 h-5" />
          </button>
        </motion.div>

        {/* 4. Vehicle Selector Dropdown matching actVehicle in activity_dashboard.xml */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col gap-1.5"
        >
          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 px-1">
            Choose Vehicle
          </label>
          <select
            value={selectedVehicle}
            onChange={(e) => setSelectedVehicle(e.target.value)}
            className="w-full h-14 px-4 bg-white dark:bg-zinc-900 border-2 border-[#3C4A6F]/30 dark:border-emerald-800 rounded-[14px] text-sm font-extrabold text-gray-900 dark:text-white outline-none focus:border-[#2E7D32] shadow-sm cursor-pointer"
          >
            {VEHICLES.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </motion.div>

        {/* 5. Primary Find Green Route Button matching btnRoute in activity_dashboard.xml */}
        <motion.button
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          onClick={handleFindGreenRoute}
          disabled={isCalculating}
          className="w-full h-14 rounded-[29px] bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-black text-base shadow-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-70"
        >
          {isCalculating ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
              <span>Calculating Eco Route...</span>
            </div>
          ) : (
            <>
              <span>🌱 Find Green Route</span>
            </>
          )}
        </motion.button>

        {/* 6. View Map & Navigate Action Buttons matching layoutActionButtons in activity_dashboard.xml */}
        <motion.div
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 gap-3"
        >
          {/* View Map Button */}
          <button
            onClick={() => router.push('/navigation')}
            className="h-13 rounded-[14px] bg-[#4C5B7D] hover:bg-[#3B4763] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
          >
            <FiMap className="w-4 h-4" />
            <span>View Map</span>
          </button>

          {/* Navigate Button */}
          <button
            onClick={handleOpenGoogleMaps}
            className="h-13 rounded-[14px] bg-[#4C5B7D] hover:bg-[#3B4763] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
          >
            <FiNavigation className="w-4 h-4" />
            <span>Navigate</span>
          </button>
        </motion.div>

        {/* 7. Green Route Summary Card matching routeResultCard in activity_dashboard.xml */}
        <AnimatePresence>
          {routeSummary && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-[#E6F0FA] dark:bg-zinc-900/95 rounded-[24px] p-5 shadow-xl border border-[#D0E2F7] dark:border-emerald-900/50 flex flex-col gap-4 my-2"
            >
              {/* Header Row */}
              <div className="flex items-center justify-between border-b border-blue-200/60 dark:border-zinc-800 pb-3">
                <span className="text-sm font-black text-[#0F52BA] dark:text-blue-400 tracking-wide uppercase">
                  GREEN ROUTE SUMMARY
                </span>
                <span className="px-3 py-1 rounded-[12px] bg-[#E2F4E5] dark:bg-emerald-950 text-[#1E6F2D] dark:text-emerald-300 text-xs font-black">
                  🌱 Best Eco Route
                </span>
              </div>

              {/* Statistics Grid: 2 columns x 3 rows matching activity_dashboard.xml */}
              <div className="grid grid-cols-2 gap-4">
                {/* Row 1: Distance */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#E5F6E8] dark:bg-emerald-950 flex items-center justify-center text-[#2E7D32] flex-shrink-0">
                    <FiNavigation className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#5A6B82] dark:text-gray-400">
                      Distance
                    </span>
                    <span className="text-lg font-black text-[#0F52BA] dark:text-blue-400">
                      {routeSummary.distanceText}
                    </span>
                  </div>
                </div>

                {/* Row 1: Fuel Cost */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#E5F6E8] dark:bg-emerald-950 flex items-center justify-center text-[#2E7D32] flex-shrink-0">
                    <FiDollarSign className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#5A6B82] dark:text-gray-400">
                      Fuel Cost
                    </span>
                    <span className="text-lg font-black text-[#0F52BA] dark:text-blue-400">
                      {routeSummary.costText}
                    </span>
                  </div>
                </div>

                {/* Row 2: Travel Time */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#E5F6E8] dark:bg-emerald-950 flex items-center justify-center text-[#2E7D32] flex-shrink-0">
                    <FiClock className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#5A6B82] dark:text-gray-400">
                      Travel Time
                    </span>
                    <span className="text-lg font-black text-[#0F52BA] dark:text-blue-400">
                      {routeSummary.durationText}
                    </span>
                  </div>
                </div>

                {/* Row 2: Carbon Emission */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#E5F6E8] dark:bg-emerald-950 flex items-center justify-center text-[#2E7D32] flex-shrink-0">
                    <FiTrendingUp className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#5A6B82] dark:text-gray-400">
                      Carbon Emission
                    </span>
                    <span className="text-lg font-black text-[#0F52BA] dark:text-blue-400">
                      {routeSummary.emissionText}
                    </span>
                  </div>
                </div>

                {/* Row 3: Fuel Used */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#E5F6E8] dark:bg-emerald-950 flex items-center justify-center text-[#2E7D32] flex-shrink-0">
                    <FiDroplet className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#5A6B82] dark:text-gray-400">
                      Fuel Used
                    </span>
                    <span className="text-lg font-black text-[#0F52BA] dark:text-blue-400">
                      {routeSummary.fuelText}
                    </span>
                  </div>
                </div>

                {/* Row 3: Eco Score */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#E5F6E8] dark:bg-emerald-950 flex items-center justify-center text-[#2E7D32] flex-shrink-0">
                    <FiStar className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#5A6B82] dark:text-gray-400">
                      Eco Score
                    </span>
                    <span className="text-lg font-black text-[#0F52BA] dark:text-blue-400">
                      {routeSummary.ecoScore}
                    </span>
                  </div>
                </div>
              </div>

              {/* AI Recommendation Box matching cardAiRecommendation */}
              <div className="p-4 rounded-[16px] bg-[#F6FAF0] dark:bg-zinc-800/80 border border-[#E2E8D5] dark:border-emerald-900/40 flex items-center gap-3">
                <span className="text-2xl">🌱</span>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#0E7490] dark:text-cyan-400">
                    AI Recommendation
                  </span>
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200 mt-0.5">
                    {routeSummary.recommendation}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Real-time Sync Footer Note */}
        <div className="w-full bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-300/40 dark:border-emerald-800/40 rounded-3xl p-4 text-center my-2">
          <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
            🏆 Real-Time Sync Active ({profile?.preferredVehicle || selectedVehicle})
          </span>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
            Instant synchronization enabled between Web and Android app!
          </p>
        </div>
      </main>

      {/* Draggable Floating AI Assistant Icon — ONLY ON DASHBOARD */}
      <FloatingAIAssistant onTap={() => setIsAiModalOpen(true)} />

      {/* GreenRoute AI Assistant Modal */}
      <AiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onNavigateToRoute={(src, dest) => {
          setSource(src);
          setDestination(dest);
          handleFindGreenRoute();
        }}
      />

      {/* Bottom Navigation */}
      <Navbar />
    </div>
  );
}
