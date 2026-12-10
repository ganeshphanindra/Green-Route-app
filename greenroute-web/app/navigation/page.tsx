'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMapPin,
  FiNavigation,
  FiCrosshair,
  FiRepeat,
  FiTrendingUp,
  FiCheckCircle,
  FiX,
} from 'react-icons/fi';
import { FaCar, FaMotorcycle, FaBus, FaBicycle, FaWalking } from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';
import { saveTrip } from '@/firebase/firestore';
import { reverseGeocodeAsync } from '@/utils/routeCalculator';
import { MapPlaceholder } from '@/components/navigation/MapPlaceholder';
import { Navbar } from '@/components/navigation/Navbar';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';

const VEHICLES = [
  { id: 'Car', label: 'Car', icon: FaCar, rate: 0.19 },
  { id: 'Motorbike', label: 'Bike', icon: FaMotorcycle, rate: 0.08 },
  { id: 'Bus', label: 'Bus', icon: FaBus, rate: 0.05 },
  { id: 'Bicycle', label: 'Cycle', icon: FaBicycle, rate: 0.0 },
  { id: 'Walk', label: 'Walk', icon: FaWalking, rate: 0.0 },
];

import { useMounted } from '@/hooks/useMounted';

export default function NavigationPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();

  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('Bicycle');
  const [calculating, setCalculating] = useState(false);
  const [showInsightsBottomSheet, setShowInsightsBottomSheet] = useState(false);

  // Route Calculation Results
  const [routeInfo, setRouteInfo] = useState({
    distance: 12.4,
    duration: '32 mins',
    emission: 0.0,
    co2Saved: 2.36,
    fuelSaved: 1.1,
    moneySaved: 110,
    ecoScore: 98,
    recommendation: '🌟 Zero Emission Route! Saved 2.36 kg CO2e.',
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

  // Recalculate route metrics based on vehicle choice
  const handleCalculateRoute = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!source.trim() || !destination.trim()) {
      setSnackbar({
        message: 'Please enter starting location and destination.',
        type: 'error',
      });
      return;
    }

    setCalculating(true);
    setTimeout(() => {
      const dist = 12.4;
      const vehicleObj = VEHICLES.find((v) => v.id === selectedVehicle) || VEHICLES[0];
      const emissionVal = Number((dist * vehicleObj.rate).toFixed(2));
      const baselineEmission = Number((dist * 0.19).toFixed(2));
      const savedCo2 = Number((baselineEmission - emissionVal).toFixed(2));
      const savedFuel = Number((dist * 0.08).toFixed(1));
      const score = vehicleObj.rate === 0 ? 98 : vehicleObj.rate < 0.1 ? 88 : 72;

      setRouteInfo({
        distance: dist,
        duration: vehicleObj.id === 'Walk' ? '2 hrs 10 mins' : vehicleObj.id === 'Bicycle' ? '35 mins' : '22 mins',
        emission: emissionVal,
        co2Saved: savedCo2 > 0 ? savedCo2 : 0,
        fuelSaved: savedFuel,
        moneySaved: Math.round(savedFuel * 100),
        ecoScore: score,
        recommendation:
          vehicleObj.rate === 0
            ? '🌟 Zero Emission Route! Saved 2.36 kg CO2e.'
            : 'Consider switching to Bicycle or Bus transit to save more carbon.',
      });

      setCalculating(false);
      setShowInsightsBottomSheet(true);
    }, 600);
  };

  const handleSwapLocation = () => {
    setSource(destination);
    setDestination(source);
    setSnackbar({ message: 'Locations interchanged', type: 'info' });
  };

  const handleGPSLocation = () => {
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
        setSnackbar({
          message: '📍 Location set to Current Location.',
          type: 'info',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSaveTripToHistory = async () => {
    if (!user) return;
    try {
      await saveTrip({
        userId: user.uid,
        source,
        destination,
        vehicle: selectedVehicle,
        distance: routeInfo.distance,
        duration: routeInfo.duration,
        emission: routeInfo.emission,
        ecoScore: routeInfo.ecoScore,
        fuel: routeInfo.fuelSaved,
        cost: routeInfo.moneySaved,
        recommendation: routeInfo.recommendation,
        date: new Date().toISOString().split('T')[0],
      });

      setSnackbar({
        message: 'Trip saved to Travel History and synced with Android app!',
        type: 'success',
      });
      setShowInsightsBottomSheet(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save trip';
      setSnackbar({ message: msg, type: 'error' });
    }
  };

  if (!mounted || authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E8F5E9] dark:bg-zinc-950 text-[#2E7D32]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#2E7D32] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-bold text-[#2E7D32]">
            Loading Navigation Engine...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-28 relative overflow-x-hidden">
      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: null, type: 'info' })}
      />

      <main className="max-w-md sm:max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-4 pt-5">
        {/* Header */}
        <div className="flex items-center justify-between px-1">
          <div>
            <span className="text-xs font-bold text-[#2E7D32] dark:text-emerald-400 uppercase tracking-wider">
              GreenRoute Navigation
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Eco Route Finder
            </h1>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-[#E8F5E9] dark:bg-emerald-950 text-[#2E7D32] dark:text-emerald-300 font-extrabold text-xs">
            GPS Active 🛰️
          </span>
        </div>

        {/* Card Search Container matching cardSearch in Android activity_main.xml */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-[24px] p-5 shadow-xl border border-[#C8E6C9] dark:border-emerald-900/40 flex flex-col gap-3 relative"
        >
          {/* Source Input */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center justify-between">
              <span>From (Start Location)</span>
              <button
                type="button"
                onClick={handleGPSLocation}
                className="text-[#2E7D32] hover:underline flex items-center gap-1 font-extrabold"
              >
                <FiCrosshair className="w-3.5 h-3.5" />
                <span>GPS Location</span>
              </button>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#2E7D32]" />
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Enter starting location..."
                className="w-full h-12 pl-10 pr-4 bg-slate-50 dark:bg-zinc-800 border border-[#C8E6C9] dark:border-zinc-700 rounded-[16px] text-sm font-semibold text-gray-900 dark:text-white outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          {/* Swap Location Action Button */}
          <div className="flex justify-center -my-1">
            <button
              type="button"
              onClick={handleSwapLocation}
              className="p-2 rounded-full bg-[#E8F5E9] dark:bg-emerald-950 text-[#2E7D32] hover:bg-[#C8E6C9] transition-colors border border-[#C8E6C9]"
              title="Swap Locations"
            >
              <FiRepeat className="w-4 h-4" />
            </button>
          </div>

          {/* Destination Input */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
              To (Destination)
            </label>
            <div className="relative">
              <FiMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-500" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter destination address..."
                className="w-full h-12 pl-10 pr-4 bg-slate-50 dark:bg-zinc-800 border border-[#C8E6C9] dark:border-zinc-700 rounded-[16px] text-sm font-semibold text-gray-900 dark:text-white outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          {/* Vehicle Selector Chips */}
          <div className="flex flex-col gap-1.5 pt-1">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
              Select Transport Mode
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {VEHICLES.map((v) => {
                const Icon = v.icon;
                const isSelected = selectedVehicle === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVehicle(v.id)}
                    className={`px-3.5 py-2 rounded-[16px] text-xs font-extrabold flex items-center gap-2 transition-all flex-shrink-0 border ${
                      isSelected
                        ? 'bg-[#2E7D32] text-white border-[#2E7D32] shadow-md'
                        : 'bg-slate-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-[#2E7D32]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{v.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calculate Eco Route Button */}
          <button
            type="button"
            onClick={handleCalculateRoute}
            disabled={calculating}
            className="w-full h-13 mt-1 rounded-[16px] bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            {calculating ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Computing Eco Route...</span>
              </div>
            ) : (
              <>
                <FiNavigation className="w-4 h-4" />
                <span>Calculate Eco Route</span>
              </>
            )}
          </button>
        </motion.div>

        {/* Map Preview Placeholder Card */}
        <MapPlaceholder
          source={source}
          destination={destination}
          vehicle={selectedVehicle}
          distanceKm={routeInfo.distance}
        />
      </main>

      {/* Android Route Details Bottom Sheet Modal matching layout_trip_insights_bottom_sheet.xml */}
      <AnimatePresence>
        {showInsightsBottomSheet && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-0 sm:p-4">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="bg-white dark:bg-zinc-900 rounded-t-[32px] sm:rounded-[32px] p-6 max-w-lg w-full shadow-2xl border-t sm:border border-[#C8E6C9] dark:border-emerald-900/50 max-h-[85vh] overflow-y-auto flex flex-col gap-4"
            >
              {/* Handle Bar matching layout_trip_insights_bottom_sheet.xml */}
              <div className="w-10 h-1.5 bg-gray-300 dark:bg-zinc-700 rounded-full mx-auto" />

              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                <div>
                  <h3 className="text-xl font-extrabold text-[#2E7D32] dark:text-emerald-400">
                    Trip Insights & Route Details
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Analytics summary for selected route
                  </p>
                </div>
                <button
                  onClick={() => setShowInsightsBottomSheet(false)}
                  className="p-1 text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* 4 Analytics Grid Cards matching layout_trip_insights_bottom_sheet.xml */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3.5 rounded-[16px] bg-[#E8F5E9] dark:bg-emerald-950/60 border border-[#C8E6C9] dark:border-emerald-900/40">
                  <span className="text-xs font-bold text-[#2E7D32] dark:text-emerald-400 block">
                    🌱 CO₂ Saved
                  </span>
                  <span className="text-lg font-extrabold text-gray-900 dark:text-white mt-0.5 block">
                    {routeInfo.co2Saved} kg
                  </span>
                </div>

                <div className="p-3.5 rounded-[16px] bg-[#E8F5E9] dark:bg-emerald-950/60 border border-[#C8E6C9] dark:border-emerald-900/40">
                  <span className="text-xs font-bold text-[#2E7D32] dark:text-emerald-400 block">
                    ⛽ Fuel Saved
                  </span>
                  <span className="text-lg font-extrabold text-gray-900 dark:text-white mt-0.5 block">
                    {routeInfo.fuelSaved} L
                  </span>
                </div>

                <div className="p-3.5 rounded-[16px] bg-[#E8F5E9] dark:bg-emerald-950/60 border border-[#C8E6C9] dark:border-emerald-900/40">
                  <span className="text-xs font-bold text-[#2E7D32] dark:text-emerald-400 block">
                    💰 Money Saved
                  </span>
                  <span className="text-lg font-extrabold text-gray-900 dark:text-white mt-0.5 block">
                    ₹{routeInfo.moneySaved}
                  </span>
                </div>

                <div className="p-3.5 rounded-[16px] bg-[#E8F5E9] dark:bg-emerald-950/60 border border-[#C8E6C9] dark:border-emerald-900/40">
                  <span className="text-xs font-bold text-amber-600 block">
                    🏆 Eco Score
                  </span>
                  <span className="text-lg font-extrabold text-amber-600 mt-0.5 block">
                    {routeInfo.ecoScore}/100
                  </span>
                </div>
              </div>

              {/* Recommendation Note */}
              <div className="p-3.5 rounded-[16px] bg-emerald-50 dark:bg-zinc-800 text-xs font-semibold text-[#2E7D32] dark:text-emerald-300 flex items-start gap-2">
                <FiTrendingUp className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{routeInfo.recommendation}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setShowInsightsBottomSheet(false)}
                  className="flex-1 h-12 rounded-[16px] border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 font-bold text-sm hover:bg-gray-100"
                >
                  Close
                </button>
                <button
                  onClick={handleSaveTripToHistory}
                  className="flex-1 h-12 rounded-[16px] bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2"
                >
                  <FiCheckCircle className="w-4 h-4" />
                  <span>Save Trip</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Navbar */}
      <Navbar />
    </div>
  );
}
