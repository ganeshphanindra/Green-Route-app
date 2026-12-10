'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiArrowRight, FiKey } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '@/hooks/useAuth';
import { signInWithEmail, signInWithGoogle } from '@/firebase/auth';
import { FloatingLeaves } from '@/components/ui/FloatingLeaves';
import { Input } from '@/components/ui/Input';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';
import { PasskeyModal } from '@/components/ui/PasskeyModal';
import { useMounted } from '@/hooks/useMounted';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60000; // 60 seconds lockout

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();

  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Errors state
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Security Rate Limiting State
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);

  // Passkey Modal State
  const [isPasskeyModalOpen, setIsPasskeyModalOpen] = useState(false);

  // Snackbar notification
  const [snackbar, setSnackbar] = useState<{
    message: string | null;
    type: SnackbarType;
  }>({ message: null, type: 'info' });

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  // Rate Limiting Timer Effect
  useEffect(() => {
    if (!lockoutTime) return;

    const timer = setInterval(() => {
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((lockoutTime - now) / 1000));
      setLockoutRemaining(remaining);

      if (remaining <= 0) {
        setLockoutTime(null);
        setFailedAttempts(0);
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [lockoutTime]);

  const validateForm = () => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');

    if (!emailOrPhone.trim()) {
      setEmailError('Email or phone number is required');
      isValid = false;
    } else if (
      emailOrPhone.includes('@') &&
      !/\S+@\S+\.\S+/.test(emailOrPhone)
    ) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (lockoutTime && lockoutRemaining > 0) {
      setSnackbar({
        message: `Too many failed attempts. Please wait ${lockoutRemaining}s before trying again.`,
        type: 'error',
      });
      return;
    }

    if (!validateForm()) return;

    setIsLoading(true);
    setSnackbar({ message: null, type: 'info' });

    try {
      // Firebase email login expects standard email format
      let formattedEmail = emailOrPhone.trim();
      if (!formattedEmail.includes('@') && /^\d+$/.test(formattedEmail)) {
        // Handle phone format fallback if stored as email prefix
        formattedEmail = `${formattedEmail}@greenroute.app`;
      }

      await signInWithEmail(formattedEmail, password);
      
      setSnackbar({
        message: 'Login successful! Redirecting to Dashboard...',
        type: 'success',
      });
      
      setTimeout(() => {
        router.push('/dashboard');
      }, 500);
    } catch (err: unknown) {
      const newFailedAttempts = failedAttempts + 1;
      setFailedAttempts(newFailedAttempts);

      if (newFailedAttempts >= MAX_FAILED_ATTEMPTS) {
        const unlockAt = Date.now() + LOCKOUT_DURATION_MS;
        setLockoutTime(unlockAt);
        setLockoutRemaining(60);
        setSnackbar({
          message: 'Too many failed login attempts. Account temporarly locked for 60s.',
          type: 'error',
        });
      } else {
        // Professional generic error message required by security rules
        setSnackbar({
          message: 'Incorrect email/phone or password. Please try again.',
          type: 'error',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isLoading || googleLoading) return;
    setGoogleLoading(true);

    try {
      await signInWithGoogle();
      setSnackbar({
        message: 'Google Sign-In successful! Opening Dashboard...',
        type: 'success',
      });
      setTimeout(() => {
        router.push('/dashboard');
      }, 500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google login failed';
      setSnackbar({
        message: msg.includes('popup-closed-by-user')
          ? 'Google sign-in was cancelled.'
          : 'Unable to sign in with Google. Please check your network and try again.',
        type: 'error',
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  if (!mounted) return null;

  const isFormDisabled = isLoading || googleLoading || (lockoutTime !== null && lockoutRemaining > 0);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#1B5E20] via-[#2E7D32] to-[#0F9D58] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-y-auto font-sans select-none">
      {/* Animated Floating Leaves Particle Overlay */}
      <FloatingLeaves />

      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar({ message: null, type: 'info' })}
      />

      <PasskeyModal
        isOpen={isPasskeyModalOpen}
        onClose={() => setIsPasskeyModalOpen(false)}
      />

      <div className="w-full max-w-md my-auto relative z-10 flex flex-col gap-5 py-4 sm:py-6">
        {/* Top Header & Branding */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center"
        >
          {/* GreenRoute Official App Icon */}
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white shadow-2xl border-[3px] border-[#C8E6C9] flex items-center justify-center mb-3 transform hover:scale-105 transition-transform">
            <span className="text-4xl sm:text-5xl">🌿</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            GreenRoute
          </h1>
          <p className="text-xs sm:text-sm font-bold text-[#E8F5E9] mt-0.5 tracking-wide">
            Eco-Friendly Navigation System
          </p>
        </motion.div>

        {/* Welcome Text Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="px-1 text-left sm:text-center"
        >
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome Back 👋
          </h2>
          <p className="text-xs sm:text-sm text-[#E8F5E9] mt-1 font-medium">
            Continue your eco-friendly journey.
          </p>
        </motion.div>

        {/* Frosted Glass Login Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-[#F7FCF9]/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#C8E6C9] dark:border-emerald-900/50"
        >
          {lockoutTime && lockoutRemaining > 0 && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-xl text-center">
              <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                🔒 Security Lockout Active
              </p>
              <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-0.5 font-medium">
                Try again in <span className="font-extrabold">{lockoutRemaining}s</span>
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            {/* Email or Phone Input Field */}
            <Input
              label="Email or Phone Number"
              type="text"
              placeholder="name@example.com or +1234567890"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              icon={<FiMail className="w-5 h-5 text-[#0F9D58]" />}
              error={emailError}
              disabled={isFormDisabled}
            />

            {/* Password Input Field */}
            <Input
              label="Password"
              isPassword
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<FiLock className="w-5 h-5 text-[#0F9D58]" />}
              error={passwordError}
              disabled={isFormDisabled}
            />

            {/* Remember Me & Forgot Password Options */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300 font-semibold select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isFormDisabled}
                  className="w-4 h-4 rounded text-[#0F9D58] focus:ring-[#0F9D58] accent-[#0F9D58] cursor-pointer"
                />
                <span>Remember Me</span>
              </label>

              <Link
                href="/forgot-password"
                className="font-extrabold text-[#0F9D58] hover:text-[#1B5E20] dark:hover:text-emerald-400 hover:underline transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            {/* 56dp Height Professional GreenRoute Button */}
            <button
              type="submit"
              disabled={isFormDisabled}
              className="w-full h-14 mt-2 rounded-[16px] bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] hover:from-[#1B5E20] hover:to-[#0F9D58] text-white font-extrabold text-base shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                <>
                  <span>Login</span>
                  <FiArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-2">
              <div className="flex-1 h-[1px] bg-gray-300 dark:bg-zinc-700" />
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                or continue with
              </span>
              <div className="flex-1 h-[1px] bg-gray-300 dark:bg-zinc-700" />
            </div>

            {/* OAuth & Passkey Action Buttons */}
            <div className="flex flex-col gap-2.5">
              {/* Google Sign In Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isFormDisabled}
                className="w-full h-13 rounded-[16px] bg-white dark:bg-zinc-800 border-2 border-gray-300 dark:border-zinc-700 text-gray-800 dark:text-white font-extrabold text-sm flex items-center justify-center gap-3 hover:bg-gray-50 dark:hover:bg-zinc-700/80 transition-all shadow-sm active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                {googleLoading ? (
                  <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <FcGoogle className="w-5 h-5" />
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              {/* Passkey Sign In Button */}
              <button
                type="button"
                onClick={() => setIsPasskeyModalOpen(true)}
                disabled={isFormDisabled}
                className="w-full h-13 rounded-[16px] bg-[#E8F5E9] dark:bg-zinc-800/60 border-2 border-[#C8E6C9] dark:border-zinc-700 text-[#1B5E20] dark:text-emerald-300 font-extrabold text-sm flex items-center justify-center gap-2.5 hover:bg-[#C8E6C9]/50 dark:hover:bg-zinc-700/50 transition-all shadow-sm active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <FiKey className="w-5 h-5 text-[#0F9D58] dark:text-emerald-400" />
                <span>🔐 Sign in with Passkey</span>
              </button>
            </div>
          </form>
        </motion.div>

        {/* Bottom Sign Up Link */}
        <div className="text-center text-sm font-semibold text-[#E8F5E9]">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-extrabold text-white underline ml-1 hover:text-emerald-200 transition-colors"
          >
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
