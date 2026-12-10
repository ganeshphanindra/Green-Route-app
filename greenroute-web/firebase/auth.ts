import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  User,
  NextOrObserver,
  Unsubscribe,
} from 'firebase/auth';
import { auth } from './firebase';

const googleProvider = new GoogleAuthProvider();

/**
 * Sign up a new user with Email and Password
 */
export async function signUpWithEmail(
  email: string,
  pass: string,
  displayName?: string
): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email, pass);
  if (displayName && credential.user) {
    await updateProfile(credential.user, { displayName });
  }
  return credential.user;
}

/**
 * Sign in an existing user with Email and Password
 */
export async function signInWithEmail(
  email: string,
  pass: string
): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, pass);
  return credential.user;
}

/**
 * Sign in user with Google Auth provider
 */
export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

/**
 * Sign out current user
 */
export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Get current authenticated user
 */
export function getCurrentUser(): User | null {
  return auth.currentUser;
}

/**
 * Update current user profile details (displayName, photoURL)
 */
export async function updateUserProfile(
  displayName?: string,
  photoURL?: string
): Promise<void> {
  if (!auth.currentUser) throw new Error('No user is currently signed in');
  await updateProfile(auth.currentUser, {
    ...(displayName && { displayName }),
    ...(photoURL && { photoURL }),
  });
}

/**
 * Listen to auth state changes
 */
export function onAuthUserChange(
  nextOrObserver: NextOrObserver<User | null>
): Unsubscribe {
  return onAuthStateChanged(auth, nextOrObserver);
}
