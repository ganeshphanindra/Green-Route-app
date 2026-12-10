'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiNavigation, FiBarChart2, FiClock, FiUser } from 'react-icons/fi';

export interface QuickActionsProps {
  onNavigationClick?: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onNavigationClick,
}) => {
  const actions = [
    {
      id: 'navigation',
      title: 'Navigation',
      desc: 'Route planner',
      icon: FiNavigation,
      color: 'bg-emerald-500 text-white',
      isNav: true,
    },
    {
      id: 'analytics',
      title: 'Analytics',
      desc: 'Eco insights',
      icon: FiBarChart2,
      color: 'bg-teal-600 text-white',
      href: '/analytics',
    },
    {
      id: 'history',
      title: 'History',
      desc: 'Trip log',
      icon: FiClock,
      color: 'bg-green-600 text-white',
      href: '/history',
    },
    {
      id: 'profile',
      title: 'Profile',
      desc: 'Account stats',
      icon: FiUser,
      color: 'bg-emerald-700 text-white',
      href: '/profile',
    },
  ];

  return (
    <div className="w-full flex flex-col gap-3 my-3">
      <div className="flex items-center justify-between px-1">
        <h4 className="text-base font-extrabold text-emerald-950 dark:text-white">
          Quick Actions
        </h4>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map((action, index) => {
          const Icon = action.icon;

          if (action.isNav) {
            return (
              <motion.button
                key={action.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 + index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onNavigationClick}
                className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-100 dark:border-emerald-900/30 rounded-3xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col items-center text-center gap-2 group"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${action.color} flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white block">
                    {action.title}
                  </span>
                  <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 block">
                    {action.desc}
                  </span>
                </div>
              </motion.button>
            );
          }

          return (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.2 + index * 0.05 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link
                href={action.href || '#'}
                className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-100 dark:border-emerald-900/30 rounded-3xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col items-center text-center gap-2 group block"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${action.color} flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white block">
                    {action.title}
                  </span>
                  <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 block">
                    {action.desc}
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
