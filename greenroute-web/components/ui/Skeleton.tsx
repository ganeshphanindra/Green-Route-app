'use client';

import React from 'react';

export interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rectangular',
}) => {
  const baseStyle =
    'animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-zinc-800 dark:via-zinc-700 dark:to-zinc-800';

  if (variant === 'circular') {
    return <div className={`rounded-full ${baseStyle} ${className}`} />;
  }

  if (variant === 'text') {
    return <div className={`h-4 rounded-md ${baseStyle} ${className}`} />;
  }

  if (variant === 'card') {
    return (
      <div
        className={`rounded-3xl p-5 border border-emerald-100/50 dark:border-emerald-900/30 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md flex flex-col gap-3 ${className}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl animate-pulse bg-gray-200 dark:bg-zinc-800" />
          <div className="flex flex-col gap-1.5 flex-1">
            <div className="h-4 w-1/3 rounded bg-gray-200 dark:bg-zinc-800 animate-pulse" />
            <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-zinc-800 animate-pulse" />
          </div>
        </div>
        <div className="h-16 w-full rounded-2xl bg-gray-200 dark:bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  return <div className={`rounded-2xl ${baseStyle} ${className}`} />;
};
