'use client';

import React, { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  isPassword?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  icon,
  error,
  isPassword = false,
  type = 'text',
  className = '',
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="w-full flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="relative flex items-center">
        {icon && (
          <div className="absolute left-3.5 text-emerald-600 dark:text-emerald-400 flex items-center pointer-events-none">
            {icon}
          </div>
        )}
        <input
          type={inputType}
          aria-invalid={!!error}
          className={`w-full h-13 py-3 ${
            icon ? 'pl-11' : 'pl-4'
          } ${
            isPassword ? 'pr-11' : 'pr-4'
          } bg-[#F4FBF7] dark:bg-zinc-800/80 border-2 ${
            error
              ? 'border-rose-500 focus:border-rose-600 focus:ring-4 focus:ring-rose-500/15'
              : 'border-[#C8E6C9] dark:border-zinc-700 focus:border-[#0F9D58] focus:ring-4 focus:ring-[#0F9D58]/15'
          } rounded-[16px] text-sm font-semibold text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-200 outline-none shadow-sm ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 text-gray-400 hover:text-[#0F9D58] dark:hover:text-emerald-400 transition-colors p-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F9D58]/20"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <FiEyeOff className="w-5 h-5" />
            ) : (
              <FiEye className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
      {error && (
        <span className="text-xs font-bold text-rose-600 dark:text-rose-400 pl-1 flex items-center gap-1 animate-fadeIn">
          {error}
        </span>
      )}
    </div>
  );
};
