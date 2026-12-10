'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiMail, FiArrowLeft, FiSend, FiCheckCircle } from 'react-icons/fi';
import { resetPassword } from '@/firebase/auth';
import { FloatingLeaves } from '@/components/ui/FloatingLeaves';
import { Input } from '@/components/ui/Input';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';
import { useMounted } from '@/hooks/useMounted';

export default function ForgotPasswordPage() {
  const mounted = useMounted();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const [snackbar, setSnackbar] = useState<{
    message: string | null;
    type: SnackbarType;
  }>({ message: null, type: 'info' });

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!emailOrPhone.trim()) {
      setError('Email address is required');
      return;
    }

    let targetEmail = emailOrPhone.trim();
    if (!targetEmail.includes('@') && /^\d+$/.test(targetEmail)) {
      targetEmail = `${targetEmail}@greenroute.app`;
    } else if (!/\S+@\S+\.\S+/.test(targetEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setSnackbar({ message: null, type: 'info' });

    try {
      await resetPassword(targetEmail);
      setSubmitted(true);
      setSnackbar({
        message: 'Reset link sent successfully.',
        type: 'success',
      });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : '';
      if (errorMsg.includes('auth/user-not-found')) {
        setSnackbar({
          message: 'Unable to send reset link. No account found with this email address.',
          type: 'error',
        });
      } else {
        setSnackbar({
          message: 'Unable to send reset link. Please check your network and try again.',
          type: 'error',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#1B5E20] via-[#2E7D32] to-[#0F9D58] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-y-auto font-sans select-none">
      <FloatingLeaves />

      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: null, type: 'info' })}
      />

      <div className="w-full max-w-md my-auto relative z-10 flex flex-col gap-5 py-4 sm:py-6">
        {/* Top Header & Branding */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center"
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white shadow-2xl border-[3px] border-[#C8E6C9] flex items-center justify-center mb-3">
            <span className="text-3xl sm:text-4xl">🔐</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Reset Your Password
          </h1>
          <p className="text-xs sm:text-sm font-bold text-[#E8F5E9] mt-0.5 max-w-xs">
            Enter your email to receive a secure password recovery link.
          </p>
        </motion.div>

        {/* Form Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="bg-[#F7FCF9]/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#C8E6C9] dark:border-emerald-900/50"
        >
          {!submitted ? (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                icon={<FiMail className="w-5 h-5 text-[#0F9D58]" />}
                error={error}
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 mt-2 rounded-[16px] bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] hover:from-[#1B5E20] hover:to-[#0F9D58] text-white font-extrabold text-base shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending reset link...</span>
                  </div>
                ) : (
                  <>
                    <span>Continue</span>
                    <FiSend className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center text-center py-4 gap-3.5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-[#0F9D58] dark:text-emerald-400 flex items-center justify-center shadow-inner">
                <FiCheckCircle className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Reset link sent.
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 font-medium">
                  We sent password recovery instructions to{' '}
                  <span className="font-extrabold text-[#0F9D58] dark:text-emerald-400">
                    {emailOrPhone}
                  </span>. Please check your inbox and spam folder.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setEmailOrPhone('');
                }}
                className="mt-2 text-xs font-bold text-[#0F9D58] hover:underline"
              >
                Try sending to another email
              </button>
            </div>
          )}
        </motion.div>

        {/* Back to Login Link */}
        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-extrabold text-white hover:text-emerald-200 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
