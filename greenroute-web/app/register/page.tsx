'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiArrowRight, FiCheck } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '@/hooks/useAuth';
import { signUpWithEmail, signInWithGoogle } from '@/firebase/auth';
import { createUserProfile } from '@/firebase/firestore';
import { FloatingLeaves } from '@/components/ui/FloatingLeaves';
import { Input } from '@/components/ui/Input';
import { Snackbar, SnackbarType } from '@/components/ui/Snackbar';
import {
  PasswordStrengthMeter,
  getPasswordCriteria,
} from '@/components/ui/PasswordStrengthMeter';
import { useMounted } from '@/hooks/useMounted';

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const mounted = useMounted();

  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [existingAccountDetected, setExistingAccountDetected] = useState(false);

  const [errors, setErrors] = useState<{
    name?: string;
    emailOrPhone?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
  }>({});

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

  const validate = () => {
    const errs: typeof errors = {};
    setExistingAccountDetected(false);

    if (!name.trim()) {
      errs.name = 'Full Name is required';
    }

    if (!emailOrPhone.trim()) {
      errs.emailOrPhone = 'Email or phone number is required';
    } else if (
      emailOrPhone.includes('@') &&
      !/\S+@\S+\.\S+/.test(emailOrPhone)
    ) {
      errs.emailOrPhone = 'Please enter a valid email address';
    }

    if (!password) {
      errs.password = 'Password is required';
    } else {
      const criteria = getPasswordCriteria(password);
      if (!criteria.minLength) {
        errs.password = 'Password must be at least 8 characters long';
      }
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    if (!agreeTerms) {
      errs.terms = 'You must agree to the Terms of Service & Privacy Policy';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setSnackbar({ message: null, type: 'info' });

    try {
      let formattedEmail = emailOrPhone.trim();
      if (!formattedEmail.includes('@') && /^\d+$/.test(formattedEmail)) {
        formattedEmail = `${formattedEmail}@greenroute.app`;
      }

      const newUser = await signUpWithEmail(formattedEmail, password, name.trim());
      
      await createUserProfile(newUser.uid, {
        name: name.trim(),
        email: formattedEmail,
        createdAt: new Date().toISOString(),
      });

      setSnackbar({
        message: 'Account created successfully! Opening Dashboard...',
        type: 'success',
      });

      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : '';
      const isEmailInUse =
        errorMsg.includes('auth/email-already-in-use') ||
        errorMsg.includes('email already exists');

      if (isEmailInUse) {
        setExistingAccountDetected(true);
        setSnackbar({
          message: 'An account with this email already exists.',
          type: 'error',
        });
      } else {
        setSnackbar({
          message: errorMsg || 'Unable to create account. Please try again.',
          type: 'error',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (loading || googleLoading) return;
    setGoogleLoading(true);

    try {
      const userCredential = await signInWithGoogle();
      await createUserProfile(userCredential.uid, {
        name: userCredential.displayName || 'Eco Explorer',
        email: userCredential.email || '',
        photoUrl: userCredential.photoURL || '',
      });
      setSnackbar({
        message: 'Account created with Google! Opening Dashboard...',
        type: 'success',
      });
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Google sign-up failed';
      setSnackbar({
        message: errorMsg.includes('popup-closed-by-user')
          ? 'Google sign-up was cancelled.'
          : 'Google authentication failed. Please try again.',
        type: 'error',
      });
    } finally {
      setGoogleLoading(false);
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

      <div className="w-full max-w-md my-auto relative z-10 flex flex-col gap-4 py-4 sm:py-6">
        {/* Top Header & Branding */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center"
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white shadow-2xl border-[3px] border-[#C8E6C9] flex items-center justify-center mb-2">
            <span className="text-3xl sm:text-4xl">🌱</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Create Your Account
          </h1>
          <p className="text-xs sm:text-sm font-bold text-[#E8F5E9] mt-0.5">
            Start your eco-friendly journey with GreenRoute today.
          </p>
        </motion.div>

        {/* Existing Account Banner if email already exists */}
        {existingAccountDetected && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-300 dark:border-amber-800 rounded-[20px] shadow-lg flex flex-col gap-3 text-amber-900 dark:text-amber-200"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 flex items-center justify-center font-bold text-sm">
                !
              </div>
              <div>
                <p className="text-xs font-bold">An account with this email already exists.</p>
                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                  Would you like to sign in instead?
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="flex-1 py-2 px-3 rounded-xl bg-[#0F9D58] hover:bg-[#1B5E20] text-white text-xs font-bold text-center transition-colors shadow"
              >
                Sign In
              </Link>
              <Link
                href="/forgot-password"
                className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-zinc-800 border border-amber-300 dark:border-zinc-700 text-gray-800 dark:text-white text-xs font-bold text-center transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
          </motion.div>
        )}

        {/* Registration Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="bg-[#F7FCF9]/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#C8E6C9] dark:border-emerald-900/50"
        >
          <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
            {/* Full Name */}
            <Input
              label="Full Name"
              type="text"
              placeholder="e.g. Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<FiUser className="w-5 h-5 text-[#0F9D58]" />}
              error={errors.name}
              disabled={loading || googleLoading}
            />

            {/* Email / Phone */}
            <Input
              label="Email or Phone Number"
              type="text"
              placeholder="name@example.com or +1234567890"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              icon={<FiMail className="w-5 h-5 text-[#0F9D58]" />}
              error={errors.emailOrPhone}
              disabled={loading || googleLoading}
            />

            {/* Password */}
            <div>
              <Input
                label="Password"
                isPassword
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<FiLock className="w-5 h-5 text-[#0F9D58]" />}
                error={errors.password}
                disabled={loading || googleLoading}
              />
              {/* Password Strength Meter & Requirement Checklist */}
              <PasswordStrengthMeter password={password} />
            </div>

            {/* Confirm Password */}
            <Input
              label="Confirm Password"
              isPassword
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<FiLock className="w-5 h-5 text-[#0F9D58]" />}
              error={errors.confirmPassword}
              disabled={loading || googleLoading}
            />

            {/* Terms of Service & Privacy Policy Checkbox */}
            <div className="flex flex-col gap-1 pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs font-semibold text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  disabled={loading || googleLoading}
                  className="w-4 h-4 mt-0.5 rounded text-[#0F9D58] focus:ring-[#0F9D58] accent-[#0F9D58] cursor-pointer shrink-0"
                />
                <span>
                  I agree to the{' '}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="text-[#0F9D58] font-bold hover:underline"
                  >
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="text-[#0F9D58] font-bold hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </span>
              </label>
              {errors.terms && (
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 pl-1">
                  {errors.terms}
                </span>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full h-14 mt-2 rounded-[16px] bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] hover:from-[#1B5E20] hover:to-[#0F9D58] text-white font-extrabold text-base shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Creating account...</span>
                </div>
              ) : (
                <>
                  <span>Create Account</span>
                  <FiArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-1">
              <div className="flex-1 h-[1px] bg-gray-300 dark:bg-zinc-700" />
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                or sign up with
              </span>
              <div className="flex-1 h-[1px] bg-gray-300 dark:bg-zinc-700" />
            </div>

            {/* Google Sign In */}
            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={loading || googleLoading}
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
          </form>
        </motion.div>

        {/* Bottom Link */}
        <div className="text-center text-sm font-semibold text-[#E8F5E9]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-extrabold text-white underline ml-1 hover:text-emerald-200 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
