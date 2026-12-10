'use client';

import React from 'react';
import { FiMaximize2 } from 'react-icons/fi';
import { useMounted } from '@/hooks/useMounted';

export interface MapPlaceholderProps {
  source?: string;
  destination?: string;
  distanceKm?: number;
  vehicle?: string;
  isCalculating?: boolean;
}

export const MapPlaceholder: React.FC<MapPlaceholderProps> = ({
  source = 'Current Location',
  destination = 'Target Destination',
  distanceKm = 12.4,
  vehicle = 'Car',
  isCalculating = false,
}) => {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <div className="w-full relative rounded-3xl overflow-hidden bg-slate-900 border border-emerald-500/30 shadow-xl h-64 sm:h-80 animate-pulse" />
    );
  }

  return (
    <div className="w-full relative rounded-3xl overflow-hidden bg-slate-900 border border-emerald-500/30 shadow-xl h-64 sm:h-80 flex flex-col justify-between p-4">
      {/* Map Graphic Overlay Background */}
      <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      {/* Top Map Controls */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/90 backdrop-blur-md border border-emerald-500/40 text-emerald-400 text-xs font-bold shadow-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Google Maps Engine</span>
        </div>

        <button
          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white transition-colors"
          title="Expand Map"
          aria-label="Expand Map"
        >
          <FiMaximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Center Animated Route Path Graphic */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center">
        {isCalculating ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-3 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold text-emerald-300">
              Calculating Eco Detours...
            </span>
          </div>
        ) : (
          <div className="w-full max-w-xs flex flex-col gap-2 p-3 rounded-2xl bg-slate-800/90 backdrop-blur-md border border-emerald-500/30 text-white">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-emerald-400">📍 {source}</span>
              <span className="text-rose-400">🏁 {destination}</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-700 overflow-hidden relative">
              <div className="absolute top-0 bottom-0 left-0 w-3/4 bg-gradient-to-r from-emerald-500 to-teal-400 animate-pulse" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-400 font-semibold">
              <span>Mode: {vehicle}</span>
              <span className="text-emerald-400 font-bold">{distanceKm} km</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="relative z-10 flex items-center justify-between text-xs font-semibold text-gray-300 bg-slate-800/80 px-3 py-2 rounded-2xl border border-emerald-500/20">
        <span>Green Route Selected</span>
        <span className="text-emerald-400 font-extrabold">GPS Ready</span>
      </div>
    </div>
  );
};
