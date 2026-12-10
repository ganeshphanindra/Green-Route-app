import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { updateUserProfileData, getUserProfile } from '@/firebase/firestore';

export type ThemeMode = 'light' | 'dark' | 'system';

/**
 * Utility function to apply or remove 'dark' class on <html> document element
 */
export function applyTheme(mode: ThemeMode) {
  if (typeof window === 'undefined') return;

  let isDark = false;
  if (mode === 'dark') {
    isDark = true;
  } else if (mode === 'light') {
    isDark = false;
  } else {
    isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

/**
 * Custom hook for managing App Theme & Appearance across Next.js app
 */
export function useTheme() {
  const { user } = useAuth();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');

  // Load theme from localStorage and Firestore on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const savedTheme = localStorage.getItem('greenroute_theme') as ThemeMode | null;
    if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
      setThemeModeState(savedTheme);
      applyTheme(savedTheme);
    } else {
      applyTheme('dark');
    }

    if (user?.uid) {
      getUserProfile(user.uid).then((profile) => {
        if (profile?.theme && ['light', 'dark', 'system'].includes(profile.theme)) {
          const cloudTheme = profile.theme as ThemeMode;
          setThemeModeState(cloudTheme);
          localStorage.setItem('greenroute_theme', cloudTheme);
          applyTheme(cloudTheme);
        }
      });
    }
  }, [user?.uid]);

  const setThemeMode = (newMode: ThemeMode) => {
    setThemeModeState(newMode);
    localStorage.setItem('greenroute_theme', newMode);
    applyTheme(newMode);

    if (user?.uid) {
      updateUserProfileData(user.uid, { theme: newMode }).catch(() => {});
    }
  };

  return { themeMode, setThemeMode };
}
