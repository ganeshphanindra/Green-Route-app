'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
  isLoading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  isLoading = false,
  loadingText,
  icon,
  fullWidth = true,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyle =
    'h-14 font-bold text-base rounded-2xl flex items-center justify-center gap-2.5 transition-all shadow-md active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-emerald-500/20 shadow-lg',
    outline:
      'bg-white dark:bg-zinc-900 border-2 border-emerald-200 dark:border-emerald-800 text-gray-800 dark:text-white hover:bg-emerald-50/50 dark:hover:bg-zinc-800',
    ghost:
      'bg-transparent text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-zinc-800/50 shadow-none',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled || isLoading ? 1 : 1.01 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      disabled={disabled || isLoading}
      className={`${baseStyle} ${variants[variant]} ${
        fullWidth ? 'w-full' : 'px-6'
      } ${className}`}
      {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
    >
      {isLoading ? (
        <div className="flex items-center gap-2.5">
          <svg
            className="animate-spin h-5 w-5 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>{loadingText || 'Please wait...'}</span>
        </div>
      ) : (
        <>
          <span>{children}</span>
          {icon && <span className="flex items-center">{icon}</span>}
        </>
      )}
    </motion.button>
  );
};
