'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiAward, FiNavigation, FiMapPin } from 'react-icons/fi';

export interface EcoStatsGridProps {
  co2Saved?: number;
  ecoScore?: number;
  totalTrips?: number;
  distanceTravelled?: number;
}

export const EcoStatsGrid: React.FC<EcoStatsGridProps> = ({
  co2Saved = 0.0,
  ecoScore = 85.0,
  totalTrips = 0,
  distanceTravelled = 0.0,
}) => {
  const stats = [
    {
      id: 'co2',
      title: "Today's Carbon Saved",
      value: `${co2Saved.toFixed(1)} kg`,
      subtitle: 'CO2e avoided',
      icon: FiTrendingUp,
      color: 'from-emerald-500/10 to-teal-500/20 text-emerald-600 dark:text-emerald-400',
      badge: 'Eco Impact',
    },
    {
      id: 'score',
      title: 'Eco Score',
      value: `${Math.round(ecoScore)} / 100`,
      subtitle: 'Greener than 88% users',
      icon: FiAward,
      color: 'from-amber-500/10 to-emerald-500/20 text-amber-600 dark:text-amber-400',
      badge: 'Top 10%',
    },
    {
      id: 'trips',
      title: 'Total Trips',
      value: `${totalTrips}`,
      subtitle: 'Trips completed',
      icon: FiNavigation,
      color: 'from-blue-500/10 to-emerald-500/20 text-blue-600 dark:text-blue-400',
      badge: 'Activity',
    },
    {
      id: 'distance',
      title: 'Distance Travelled',
      value: `${distanceTravelled.toFixed(1)} km`,
      subtitle: 'Total eco distance',
      icon: FiMapPin,
      color: 'from-teal-500/10 to-emerald-500/20 text-teal-600 dark:text-teal-400',
      badge: 'Coverage',
    },
  ];

  return (
    <div className="w-full flex flex-col gap-3 my-4">
      <div className="flex items-center justify-between px-1">
        <h4 className="text-base font-extrabold text-emerald-950 dark:text-white">
          Today&apos;s Eco Summary
        </h4>
        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          Live Data
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 + index * 0.05 }}
              className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-100 dark:border-emerald-900/30 rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                  {stat.badge}
                </span>
              </div>

              <div>
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 block truncate">
                  {stat.title}
                </span>
                <span className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mt-0.5 block tracking-tight">
                  {stat.value}
                </span>
                <span className="text-[11px] font-medium text-emerald-600/80 dark:text-emerald-400/80 mt-1 block">
                  {stat.subtitle}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
