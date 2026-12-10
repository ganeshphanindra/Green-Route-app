'use client';

import React from 'react';
import { FiCheck, FiX } from 'react-icons/fi';

interface PasswordStrengthMeterProps {
  password: string;
}

export interface PasswordCriteria {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}

export function getPasswordCriteria(password: string): PasswordCriteria {
  return {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  };
}

export function calculatePasswordStrength(criteria: PasswordCriteria): {
  score: number; // 0 - 3
  label: 'Weak' | 'Medium' | 'Strong';
  color: string;
  bgColor: string;
  widthPercentage: number;
} {
  const metCount = Object.values(criteria).filter(Boolean).length;

  if (metCount <= 2) {
    return {
      score: 1,
      label: 'Weak',
      color: 'text-rose-500',
      bgColor: 'bg-rose-500',
      widthPercentage: 33,
    };
  } else if (metCount <= 4) {
    return {
      score: 2,
      label: 'Medium',
      color: 'text-amber-500',
      bgColor: 'bg-amber-500',
      widthPercentage: 66,
    };
  } else {
    return {
      score: 3,
      label: 'Strong',
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500',
      widthPercentage: 100,
    };
  }
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
}) => {
  if (!password) return null;

  const criteria = getPasswordCriteria(password);
  const strength = calculatePasswordStrength(criteria);

  const checklistItems = [
    { label: 'Minimum 8 characters', met: criteria.minLength },
    { label: 'Uppercase letter', met: criteria.hasUppercase },
    { label: 'Lowercase letter', met: criteria.hasLowercase },
    { label: 'Number', met: criteria.hasNumber },
    { label: 'Special character', met: criteria.hasSpecialChar },
  ];

  return (
    <div className="w-full flex flex-col gap-2 mt-1 p-3 bg-emerald-50/50 dark:bg-zinc-800/40 rounded-xl border border-emerald-100 dark:border-zinc-800 transition-all">
      {/* Strength Bar & Label */}
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-gray-600 dark:text-gray-400">Password Strength:</span>
        <span className={`${strength.color} transition-colors`}>
          {strength.label}
        </span>
      </div>

      {/* Visual Progress Bar */}
      <div className="w-full h-1.5 bg-gray-200 dark:bg-zinc-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${strength.bgColor} transition-all duration-300 ease-out`}
          style={{ width: `${strength.widthPercentage}%` }}
        />
      </div>

      {/* Criteria Checklist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
        {checklistItems.map((item, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-1.5 text-[11px] font-semibold transition-colors ${
              item.met
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-gray-400 dark:text-gray-500'
            }`}
          >
            {item.met ? (
              <FiCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            ) : (
              <FiX className="w-3.5 h-3.5 text-gray-300 dark:text-zinc-600 flex-shrink-0" />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
