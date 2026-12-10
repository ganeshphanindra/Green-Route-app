'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

export type SnackbarType = 'success' | 'error' | 'info';

export interface SnackbarProps {
  message: string | null;
  type?: SnackbarType;
  onClose: () => void;
  duration?: number;
}

export const Snackbar: React.FC<SnackbarProps> = ({
  message,
  type = 'info',
  onClose,
  duration = 4000,
}) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const bgColors = {
    success: 'bg-emerald-600 border-emerald-400 text-white',
    error: 'bg-rose-600 border-rose-400 text-white',
    info: 'bg-teal-700 border-teal-500 text-white',
  };

  const Icons = {
    success: <FiCheckCircle className="w-5 h-5 text-white flex-shrink-0" />,
    error: <FiAlertCircle className="w-5 h-5 text-white flex-shrink-0" />,
    info: <FiInfo className="w-5 h-5 text-white flex-shrink-0" />,
  };

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed top-6 right-6 z-50 max-w-md w-full px-4"
        >
          <div
            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-xl border backdrop-blur-md ${bgColors[type]}`}
          >
            {Icons[type]}
            <p className="flex-1 text-sm font-medium leading-snug">{message}</p>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/20 transition-colors"
              aria-label="Close notification"
            >
              <FiX className="w-4 h-4 text-white" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
