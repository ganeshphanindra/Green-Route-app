'use client';

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import { AndroidAnalyticsResult, computeAndroidAnalytics } from '@/utils/analyticsSync';
import { motion } from 'framer-motion';
import { useMounted } from '@/hooks/useMounted';

// Register Chart.js modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

export interface AnalyticsChartsProps {
  analytics?: AndroidAnalyticsResult;
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ analytics }) => {
  const mounted = useMounted();
  const data = analytics ?? computeAndroidAnalytics([]);

  if (!mounted) {
    return (
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-64 rounded-3xl bg-white/80 dark:bg-zinc-900/80 animate-pulse border border-[#C8E6C9]"
          />
        ))}
      </div>
    );
  }

  // Chart 1: Carbon Saved Trend (Line Chart)
  const carbonSavedData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Carbon Saved (kg CO2e)',
        data: data.weeklyCarbonSaved.map((v) => Number(v.toFixed(2))),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#059669',
        pointRadius: 4,
      },
    ],
  };

  // Chart 2: Weekly Trips (Bar Chart)
  const weeklyTripsData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Trips Completed',
        data: data.weeklyTripsMonth,
        backgroundColor: '#059669',
        borderRadius: 12,
      },
    ],
  };

  // Chart 3: Monthly Distance (Bar Chart)
  const monthlyDistanceData = {
    labels: data.monthlyLabels,
    datasets: [
      {
        label: 'Distance (km)',
        data: data.monthlyDistances.map((v) => Number(v.toFixed(1))),
        backgroundColor: '#0d9488',
        borderRadius: 12,
      },
    ],
  };

  // Chart 4: Fuel Saved (Doughnut Chart)
  const fuelSavedData = {
    labels: ['Petrol Saved (L)', 'Diesel Saved (L)', 'EV/Active Power (kWh)'],
    datasets: [
      {
        data: [
          Number(data.petrolSavedL.toFixed(1)),
          Number(data.dieselSavedL.toFixed(1)),
          Number(data.electricPowerKwh.toFixed(1)),
        ],
        backgroundColor: ['#10b981', '#0d9488', '#34d399'],
        borderWidth: 0,
      },
    ],
  };

  // Chart 5: CO2 Reduction by Vehicle (Doughnut Chart matching Android palette)
  const vehicleReductionData = {
    labels: ['Car', 'Bike', 'Bus', 'Cycle'],
    datasets: [
      {
        data: [data.carTrips, data.bikeTrips, data.busTrips, data.cycleTrips],
        backgroundColor: ['#2E7D32', '#FBC02D', '#E53935', '#1565C0'],
        borderWidth: 0,
      },
    ],
  };

  const ecoScorePct = Math.min(100, Math.round((data.avgEcoScore / 5) * 100));
  const fuelEfficiencyPct =
    data.totalDistanceKm > 0
      ? Math.min(100, Math.round((data.totalFuelSavedL / (data.totalDistanceKm / 15)) * 100))
      : 0;
  const activeCommutePct =
    data.totalTrips > 0
      ? Math.min(100, Math.round(((data.cycleTrips + data.busTrips) / data.totalTrips) * 100))
      : 0;
  const consistencyPct = Math.min(100, Math.round((data.activeDaysThisWeek / 7) * 100));

  // Chart 6: Eco Score Radar Chart
  const ecoScoreRadarData = {
    labels: [
      'Sustainability',
      'Fuel Savings',
      'Active Commute',
      'Trip Efficiency',
      'Consistency',
    ],
    datasets: [
      {
        label: 'Eco Performance',
        data: [ecoScorePct, fuelEfficiencyPct, activeCommutePct, ecoScorePct, consistencyPct],
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: '#10b981',
        pointBackgroundColor: '#047857',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: { family: 'sans-serif', size: 12 },
        },
      },
    },
  };

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
      {/* 1. Carbon Saved Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
            🌱 Carbon Saved Trend
          </h3>
          <span className="text-xs font-bold text-emerald-600">Weekly</span>
        </div>
        <div className="h-56">
          <Line data={carbonSavedData} options={chartOptions} />
        </div>
      </motion.div>

      {/* 2. Weekly Trips Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
            🚴 Weekly Trips Activity
          </h3>
          <span className="text-xs font-bold text-emerald-600">Monthly</span>
        </div>
        <div className="h-56">
          <Bar data={weeklyTripsData} options={chartOptions} />
        </div>
      </motion.div>

      {/* 3. Monthly Distance Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
            📍 Monthly Distance
          </h3>
          <span className="text-xs font-bold text-emerald-600">2026</span>
        </div>
        <div className="h-56">
          <Bar data={monthlyDistanceData} options={chartOptions} />
        </div>
      </motion.div>

      {/* 4. Fuel Saved Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
            ⛽ Fuel Saved Breakdown
          </h3>
          <span className="text-xs font-bold text-emerald-600">Energy</span>
        </div>
        <div className="h-56 flex items-center justify-center">
          <Doughnut data={fuelSavedData} options={chartOptions} />
        </div>
      </motion.div>

      {/* 5. CO2 Reduction Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
            🚗 CO₂ Reduction Share
          </h3>
          <span className="text-xs font-bold text-emerald-600">Transport</span>
        </div>
        <div className="h-56 flex items-center justify-center">
          <Doughnut data={vehicleReductionData} options={chartOptions} />
        </div>
      </motion.div>

      {/* 6. Eco Score Radar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-emerald-200/60 dark:border-emerald-900/40"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
            🏆 Eco Score Rating
          </h3>
          <span className="text-xs font-bold text-emerald-600">
            {data.avgEcoScore.toFixed(1)} ★
          </span>
        </div>
        <div className="h-56 flex items-center justify-center">
          <Radar data={ecoScoreRadarData} options={chartOptions} />
        </div>
      </motion.div>
    </div>
  );
};
