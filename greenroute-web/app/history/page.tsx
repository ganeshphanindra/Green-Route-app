'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSearch,
  FiFilter,
  FiClock,
  FiTrash2,
  FiChevronDown,
  FiTrendingUp,
  FiCalendar,
  FiPlusCircle,
  FiDownload,
  FiFileText,
  FiFile,
  FiX,
  FiCheckCircle,
} from 'react-icons/fi';
import { FaCar, FaMotorcycle, FaBus, FaBicycle, FaWalking } from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';
import {
  getUserTripHistory,
  deleteTrip,
  subscribeDashboardStats,
  TripHistoryItem,
} from '@/firebase/firestore';
import { exportTripsToCSV, exportTripsToJSON, exportTripsToPDF } from '@/utils/reportExporter';
import { Navbar } from '@/components/navigation/Navbar';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';

const VEHICLE_ICONS: Record<string, React.ElementType> = {
  Car: FaCar,
  Motorbike: FaMotorcycle,
  Bike: FaMotorcycle,
  Bus: FaBus,
  Bicycle: FaBicycle,
  Cycle: FaBicycle,
  Walk: FaWalking,
};

import { useMounted } from '@/hooks/useMounted';

export default function HistoryPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();
  const [trips, setTrips] = useState<TripHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVehicleFilter, setSelectedVehicleFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'distance' | 'carbon' | 'score'>('newest');

  // Pagination / Infinite Scrolling state
  const [visibleCount, setVisibleCount] = useState(6);
  const [expandedTripId, setExpandedTripId] = useState<string | null>(null);

  // Export Report State
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv' | 'json'>('pdf');

  const [snackbar, setSnackbar] = useState<{
    message: string | null;
    type: SnackbarType;
  }>({ message: null, type: 'info' });

  const handleExportHistory = () => {
    if (filteredTrips.length === 0) {
      setSnackbar({ message: 'No trip records available to export.', type: 'error' });
      return;
    }

    if (exportFormat === 'csv') {
      exportTripsToCSV(filteredTrips);
    } else if (exportFormat === 'json') {
      exportTripsToJSON(filteredTrips);
    } else {
      exportTripsToPDF(filteredTrips, user?.email || '', user?.displayName || 'Eco Explorer');
    }

    setSnackbar({
      message: `Travel history report (${exportFormat.toUpperCase()}) downloaded!`,
      type: 'success',
    });
    setShowExportModal(false);
  };

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Fetch initial trip history and listen for real-time Firestore updates
  useEffect(() => {
    if (!user) return;

    getUserTripHistory(user.uid)
      .then((data) => {
        if (data && data.length > 0) {
          setTrips(data);
        } else {
          // Sample fallback trips if history is empty
          setTrips([
            {
              id: 'sample-1',
              userId: user.uid,
              source: 'Central Park, City Center',
              destination: 'GreenTech Park, Sector 5',
              vehicle: 'Bicycle',
              distance: 12.4,
              duration: '35 mins',
              emission: 0.0,
              ecoScore: 98,
              recommendation: '🌟 Zero Emission Route! Saved 2.3 kg CO2e.',
              date: '2026-08-05',
            },
            {
              id: 'sample-2',
              userId: user.uid,
              source: 'Metro Station North',
              destination: 'City Mall Plaza',
              vehicle: 'Bus',
              distance: 18.2,
              duration: '28 mins',
              emission: 0.91,
              ecoScore: 88,
              recommendation: 'Public transit route avoided 2.5 kg CO2e.',
              date: '2026-08-04',
            },
            {
              id: 'sample-3',
              userId: user.uid,
              source: 'Residential Complex',
              destination: 'University Campus',
              vehicle: 'Car',
              distance: 8.5,
              duration: '18 mins',
              emission: 1.61,
              ecoScore: 72,
              recommendation: 'Consider switching to Electric Vehicle or Bus.',
              date: '2026-08-02',
            },
          ]);
        }
      })
      .finally(() => setLoading(false));

    const unsubscribe = subscribeDashboardStats(user.uid, (snapshot) => {
      if (snapshot && !snapshot.empty) {
        const liveTrips: TripHistoryItem[] = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as TripHistoryItem),
        }));
        setTrips(liveTrips);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Infinite Scroll Trigger handler
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 50) {
      if (visibleCount < trips.length) {
        setVisibleCount((prev) => prev + 4);
      }
    }
  };

  // Filter & Sort Logic
  const filteredTrips = useMemo(() => {
    return trips
      .filter((t) => {
        const matchesSearch =
          t.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.vehicle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (t.recommendation && t.recommendation.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesVehicle =
          selectedVehicleFilter === 'All' ||
          t.vehicle.toLowerCase() === selectedVehicleFilter.toLowerCase();

        return matchesSearch && matchesVehicle;
      })
      .sort((a, b) => {
        if (sortBy === 'distance') return b.distance - a.distance;
        if (sortBy === 'carbon') return (a.emission || 0) - (b.emission || 0); // lower emission first
        if (sortBy === 'score') return Number(b.ecoScore || 0) - Number(a.ecoScore || 0);
        if (sortBy === 'oldest')
          return (a.date || '').localeCompare(b.date || '');
        return (b.date || '').localeCompare(a.date || ''); // newest default
      });
  }, [trips, searchQuery, selectedVehicleFilter, sortBy]);

  const handleDelete = async (docId?: string) => {
    if (!docId) return;
    try {
      if (!docId.startsWith('sample-')) {
        await deleteTrip(docId);
      }
      setTrips((prev) => prev.filter((t) => t.id !== docId));
      setSnackbar({
        message: 'Trip document removed from history',
        type: 'success',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete trip';
      setSnackbar({ message: msg, type: 'error' });
    }
  };

  if (!mounted || authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-emerald-200">
            Loading Travel History...
          </span>
        </div>
      </div>
    );
  }

  const vehiclesList = ['All', 'Car', 'Bike', 'Bus', 'Cycle', 'Walk'];

  return (
    <div
      onScroll={handleScroll}
      className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-gray-900 dark:text-white pb-28 relative overflow-y-auto"
    >
      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: null, type: 'info' })}
      />

      <main className="max-w-md sm:max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-4 pt-6">
        {/* Header */}
        <div className="flex items-center justify-between px-1">
          <div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              GreenRoute Records
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Travel History
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowExportModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-800 text-xs font-extrabold shadow-sm hover:bg-emerald-200 transition-colors"
            >
              <FiDownload className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Export Report</span>
            </button>
            <button
              onClick={() => router.push('/navigation')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-extrabold shadow-md hover:bg-emerald-700 transition-colors"
            >
              <FiPlusCircle className="w-4 h-4" />
              <span>New Trip</span>
            </button>
          </div>
        </div>

        {/* Search Bar matching Android activity_history.xml */}
        <div className="relative w-full">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search source, destination, or vehicle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-13 pl-12 pr-4 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md rounded-2xl border border-emerald-200/60 dark:border-emerald-900/40 text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm transition-all"
          />
        </div>

        {/* Filters & Sorting Bar */}
        <div className="flex flex-col gap-2">
          {/* Vehicle Chips Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {vehiclesList.map((v) => (
              <button
                key={v}
                onClick={() => setSelectedVehicleFilter(v)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all flex-shrink-0 ${
                  selectedVehicleFilter === v
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-zinc-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-800 hover:border-emerald-300'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center justify-between px-1 text-xs text-gray-500 dark:text-gray-400">
            <span className="font-semibold">
              Showing {Math.min(visibleCount, filteredTrips.length)} of{' '}
              {filteredTrips.length} trips
            </span>
            <div className="flex items-center gap-1">
              <FiFilter className="w-3.5 h-3.5 text-emerald-600" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent font-bold text-gray-800 dark:text-gray-200 outline-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="distance">Distance (High-Low)</option>
                <option value="carbon">Lowest CO2</option>
                <option value="score">Eco Score (High-Low)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Trips List with Animated Transitions */}
        {loading ? (
          <div className="flex flex-col items-center py-12 gap-3 text-emerald-600">
            <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold">Loading trip history...</span>
          </div>
        ) : filteredTrips.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-white/80 dark:bg-zinc-900/80 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 p-8 my-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
              <FiClock className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              No Trips Found
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs">
              No trip records match your current filter criteria.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            <AnimatePresence>
              {filteredTrips.slice(0, visibleCount).map((trip, idx) => {
                const IconComponent =
                  VEHICLE_ICONS[trip.vehicle] || VEHICLE_ICONS.Car;
                const isExpanded = expandedTripId === trip.id;

                return (
                  <motion.div
                    key={trip.id || idx}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: idx * 0.04 }}
                    className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-sm hover:shadow-md border border-emerald-100 dark:border-emerald-900/30 transition-all flex flex-col gap-3"
                  >
                    {/* Top Row: Vehicle Badge & Date */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-extrabold text-gray-900 dark:text-white">
                          {trip.vehicle}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-xs font-semibold text-gray-500 dark:text-gray-400">
                          <FiCalendar className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{trip.date || 'Recent'}</span>
                        </div>
                        <button
                          onClick={() => handleDelete(trip.id)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors"
                          title="Delete Trip"
                          aria-label="Delete Trip"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Source & Destination Journey Route */}
                    <div className="flex flex-col gap-1.5 px-1 my-1">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-gray-900 dark:text-white">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>{trip.source}</span>
                      </div>
                      <div className="w-0.5 h-3 bg-emerald-300 dark:bg-emerald-800 ml-1" />
                      <div className="flex items-center gap-2 text-sm font-extrabold text-gray-900 dark:text-white">
                        <span className="w-2 h-2 rounded-full bg-rose-500" />
                        <span>{trip.destination}</span>
                      </div>
                    </div>

                    {/* Quick Stats Banner */}
                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-emerald-50/60 dark:bg-zinc-800/60 border border-emerald-100/60 dark:border-emerald-900/20 text-center">
                      <div>
                        <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                          Distance
                        </span>
                        <span className="text-xs font-extrabold text-gray-900 dark:text-white">
                          {trip.distance} km
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                          CO2 Emission
                        </span>
                        <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                          {trip.emission} kg
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 block">
                          Eco Score
                        </span>
                        <span className="text-xs font-extrabold text-amber-600">
                          {trip.ecoScore || 85}/100
                        </span>
                      </div>
                    </div>

                    {/* Expandable Details Toggle */}
                    <button
                      onClick={() =>
                        setExpandedTripId(isExpanded ? null : (trip.id || null))
                      }
                      className="flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400 pt-1"
                    >
                      <span>
                        {isExpanded ? 'Hide Trip Details' : 'View Full Details'}
                      </span>
                      <FiChevronDown
                        className={`w-4 h-4 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {/* Expanded Section */}
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="pt-2 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-2"
                      >
                        {trip.recommendation && (
                          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-xs font-medium text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                            <FiTrendingUp className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span>{trip.recommendation}</span>
                          </div>
                        )}
                        {trip.duration && (
                          <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-300 px-1">
                            <span className="font-semibold">Duration:</span>
                            <span className="font-bold">{trip.duration}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-300 px-1">
                          <span className="font-semibold">Status:</span>
                          <span className="font-bold text-emerald-600">
                            Synced with Firestore
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Export Travel History Modal matching Android BottomSheet design */}
      <AnimatePresence>
        {showExportModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="bg-white dark:bg-zinc-900 rounded-t-[32px] sm:rounded-[32px] p-6 max-w-md w-full shadow-2xl border border-emerald-200/60 dark:border-emerald-900/50 flex flex-col gap-4"
            >
              <div className="w-10 h-1.5 bg-gray-300 dark:bg-zinc-700 rounded-full mx-auto sm:hidden" />

              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <div>
                  <h3 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                    <FiDownload className="w-5 h-5 text-emerald-600" />
                    <span>Download Travel Report</span>
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Export your trip records & carbon savings summary
                  </p>
                </div>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="p-1 text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* Stats Summary Box */}
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/50 dark:border-emerald-900/30 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-gray-500 dark:text-gray-400 block">Trips to Export</span>
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-300 text-sm">{filteredTrips.length} Records</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-gray-500 dark:text-gray-400 block">Total Distance</span>
                  <span className="font-extrabold text-gray-900 dark:text-white text-sm">
                    {filteredTrips.reduce((sum, t) => sum + (t.distance || 0), 0).toFixed(1)} km
                  </span>
                </div>
              </div>

              {/* Export Format Options */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  Select Format
                </span>

                {/* PDF Document */}
                <button
                  type="button"
                  onClick={() => setExportFormat('pdf')}
                  className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    exportFormat === 'pdf'
                      ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-600 text-emerald-900 dark:text-emerald-200 shadow-sm'
                      : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:border-emerald-300'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${exportFormat === 'pdf' ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-zinc-700 text-gray-500'}`}>
                    <FiFileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-extrabold text-xs">📄 Printable PDF Document</div>
                    <div className="text-[11px] opacity-80 mt-0.5">Formatted report with user stats & trip summary table.</div>
                  </div>
                </button>

                {/* CSV Spreadsheet */}
                <button
                  type="button"
                  onClick={() => setExportFormat('csv')}
                  className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    exportFormat === 'csv'
                      ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-600 text-emerald-900 dark:text-emerald-200 shadow-sm'
                      : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:border-emerald-300'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${exportFormat === 'csv' ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-zinc-700 text-gray-500'}`}>
                    <FiFile className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-extrabold text-xs">📊 CSV Spreadsheet (.csv)</div>
                    <div className="text-[11px] opacity-80 mt-0.5">Compatible with Microsoft Excel & Google Sheets.</div>
                  </div>
                </button>

                {/* JSON Data Backup */}
                <button
                  type="button"
                  onClick={() => setExportFormat('json')}
                  className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    exportFormat === 'json'
                      ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-600 text-emerald-900 dark:text-emerald-200 shadow-sm'
                      : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:border-emerald-300'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${exportFormat === 'json' ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-zinc-700 text-gray-500'}`}>
                    <FiFile className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-extrabold text-xs">📦 JSON Backup Data (.json)</div>
                    <div className="text-[11px] opacity-80 mt-0.5">Raw structured data backup for data export.</div>
                  </div>
                </button>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExportModal(false)}
                  className="flex-1 h-12 rounded-2xl border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 font-bold text-xs hover:bg-gray-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExportHistory}
                  className="flex-1 h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2"
                >
                  <FiCheckCircle className="w-4 h-4" />
                  <span>Download Report</span>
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
