'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiKey, FiX, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

interface PasskeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PasskeyModal: React.FC<PasskeyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const isWebAuthnSupported =
    typeof window !== 'undefined' &&
    window.PublicKeyCredential !== undefined;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-6 shadow-2xl border border-emerald-100 dark:border-zinc-800 relative overflow-hidden"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Close modal"
          >
            <FiX className="w-5 h-5" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl shadow-inner">
              <FiKey className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Passkey Authentication
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Passwordless security standard
              </p>
            </div>
          </div>

          {/* Status badge */}
          <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-300 mb-4">
            {isWebAuthnSupported ? (
              <>
                <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>WebAuthn Browser API is supported on your device.</span>
              </>
            ) : (
              <>
                <FiAlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                <span>WebAuthn is not supported in this browser environment.</span>
              </>
            )}
          </div>

          {/* Description & Technical Requirements */}
          <div className="space-y-3 text-xs text-gray-600 dark:text-gray-300">
            <p>
              Passkeys allow passwordless login using Touch ID, Face ID, Windows Hello, or hardware security keys.
            </p>
            
            <div className="p-3 bg-gray-50 dark:bg-zinc-800/60 rounded-xl border border-gray-200 dark:border-zinc-700/60 space-y-1.5">
              <span className="font-bold text-gray-800 dark:text-gray-200 block">
                Required Backend Configuration:
              </span>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-500 dark:text-gray-400">
                <li>WebAuthn Relying Party (RP) server endpoint</li>
                <li>FIDO2 credential registration & challenge verification</li>
                <li>Firebase Auth WebAuthn extension or custom server keys</li>
              </ul>
            </div>

            <p className="text-[11px] text-gray-400 dark:text-gray-500 italic">
              Note: To maintain strict production security, placeholder or fake authentication bypasses are disabled.
            </p>
          </div>

          {/* Footer Action */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md active:scale-95"
            >
              Got it
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
