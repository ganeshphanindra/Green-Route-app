'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { FiLogOut } from 'react-icons/fi';

export interface DashboardHeaderProps {
  userName?: string;
  userEmail?: string;
  photoUrl?: string;
  onSignOut?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  userName = 'Eco Explorer',
  userEmail,
  photoUrl,
  onSignOut,
}) => {
  return (
    <div className="w-full flex items-center justify-between pt-4 pb-2 z-10">
      <div className="flex items-center gap-3.5">
        {/* User Profile Avatar with Emerald Border Ring */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-emerald-500 via-teal-400 to-emerald-300 shadow-md flex items-center justify-center flex-shrink-0"
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-zinc-800 relative flex items-center justify-center border-2 border-white dark:border-zinc-900">
            {photoUrl ? (
              <Image
                src={photoUrl}
                alt={userName}
                fill
                className="object-cover"
              />
            ) : (
              <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                {userName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </motion.div>

        {/* Greeting & Display Name */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wide">
            Good Morning 👋
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950 dark:text-white leading-tight">
            {userName}
          </h2>
          {userEmail && (
            <span className="text-xs text-emerald-700/70 dark:text-emerald-300/70 truncate max-w-[180px] sm:max-w-xs">
              {userEmail}
            </span>
          )}
        </div>
      </div>

      {/* Sign Out Action Button */}
      {onSignOut && (
        <button
          onClick={onSignOut}
          className="p-2.5 rounded-2xl bg-white/80 dark:bg-zinc-800/80 border border-emerald-200/50 dark:border-emerald-900/40 text-gray-600 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors shadow-sm"
          title="Sign Out"
          aria-label="Sign Out"
        >
          <FiLogOut className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
