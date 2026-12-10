'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiHome, FiBarChart2, FiClock, FiSettings, FiUser } from 'react-icons/fi';

export interface NavbarProps {
  onNavigationClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigationClick }) => {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: FiHome },
    { label: 'Analytics', href: '/analytics', icon: FiBarChart2 },
    { label: 'History', href: '/history', icon: FiClock },
    { label: 'Settings', href: '/settings', icon: FiSettings },
    { label: 'Profile', href: '/profile', icon: FiUser },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-2 sm:p-4 pointer-events-none">
      <div className="max-w-md sm:max-w-xl mx-auto pointer-events-auto">
        <nav
          aria-label="Android Bottom Navigation"
          className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl border-t sm:border border-[#C8E6C9] dark:border-emerald-900/50 sm:rounded-[24px] px-2 py-2 shadow-2xl flex items-center justify-around"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onNavigationClick}
                aria-label={item.label}
                className="relative"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-[16px] transition-all ${
                    isActive
                      ? 'text-[#2E7D32] dark:text-emerald-400 font-extrabold'
                      : 'text-gray-500 dark:text-gray-400 hover:text-[#2E7D32]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeAndroidTab"
                      className="absolute inset-0 bg-[#E8F5E9] dark:bg-emerald-950/80 border border-[#C8E6C9] dark:border-emerald-800/60 rounded-[16px] -z-10 shadow-sm"
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-[10px] font-bold tracking-tight">
                    {item.label}
                  </span>
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

