import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
  DocumentData,
  QuerySnapshot,
  DocumentSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';

// Shared collection constants matching the Android app
export const COLLECTION_USERS = 'users';
export const COLLECTION_ROUTE_HISTORY = 'RouteHistory';
export const COLLECTION_ROUTES = 'routes';

export interface UserProfileData {
  uid: string;
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
  profileImage?: string;
  photoUrl?: string;
  gender?: string;
  dob?: string;
  city?: string;
  state?: string;
  country?: string;
  bio?: string;
  theme?: string;
  preferredVehicle?: string;
  notificationsEnabled?: boolean;
  totalTrips?: number;
  co2Saved?: number;
  distanceTravelled?: number;
  ecoScore?: number;
  createdAt?: unknown;
  lastLogin?: unknown;
  updatedAt?: unknown;
}

export interface TripHistoryItem {
  id?: string;
  userId: string;
  name?: string;
  email?: string;
  source: string;
  destination: string;
  vehicle: string;
  distance: number;
  duration?: string;
  emission: number;
  co2Saved?: number;
  co2Emission?: number;
  ecoScore?: number | string;
  fuel?: number | string;
  cost?: number | string;
  recommendation?: string;
  date?: string;
  time?: string;
  timestamp?: unknown;
}

/**
 * Create or merge a user profile document in Firestore
 */
export async function createUserProfile(
  uid: string,
  data: Partial<UserProfileData>
): Promise<void> {
  const userRef = doc(db, COLLECTION_USERS, uid);
  const payload = {
    uid,
    name: data.name || 'Eco Explorer',
    email: data.email || '',
    phone: data.phone || '',
    profileImage: data.profileImage || '',
    totalTrips: 0,
    co2Saved: 0.0,
    distanceTravelled: 0.0,
    ecoScore: 0.0,
    createdAt: serverTimestamp(),
    lastLogin: serverTimestamp(),
    ...data,
  };
  await setDoc(userRef, payload, { merge: true });
}

/**
 * Get user profile document by UID
 */
export async function getUserProfile(
  uid: string
): Promise<UserProfileData | null> {
  const userRef = doc(db, COLLECTION_USERS, uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;
  return snap.data() as UserProfileData;
}

/**
 * Subscribe to real-time User Profile changes in Firestore
 */
export function subscribeUserProfile(
  uid: string,
  callback: (snapshot: DocumentSnapshot<DocumentData>) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const userRef = doc(db, COLLECTION_USERS, uid);
  return onSnapshot(
    userRef,
    (snapshot) => callback(snapshot),
    (err) => onError && onError(err)
  );
}

/**
 * Update specific fields in a user profile
 */
export async function updateUserProfileData(
  uid: string,
  updateData: Partial<UserProfileData>
): Promise<void> {
  const userRef = doc(db, COLLECTION_USERS, uid);
  await setDoc(
    userRef,
    {
      uid,
      ...updateData,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Save a trip entry into RouteHistory collection
 */
export async function saveTrip(
  tripData: Omit<TripHistoryItem, 'id'>
): Promise<string> {
  const historyRef = collection(db, COLLECTION_ROUTE_HISTORY);
  const payload = {
    ...tripData,
    timestamp: serverTimestamp(),
  };
  const docRef = await addDoc(historyRef, payload);
  return docRef.id;
}

/**
 * Fetch trip history for a specific user ID
 */
export async function getUserTripHistory(
  userId: string
): Promise<TripHistoryItem[]> {
  const historyRef = collection(db, COLLECTION_ROUTE_HISTORY);
  try {
    const q = query(
      historyRef,
      where('userId', '==', userId),
      orderBy('timestamp', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as TripHistoryItem),
    }));
  } catch (err) {
    console.warn('Firestore index query warning, falling back to client sort:', err);
    const fallbackQ = query(historyRef, where('userId', '==', userId));
    const snap = await getDocs(fallbackQ);
    const items = snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as TripHistoryItem),
    }));
    return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }
}

/**
 * Subscribe to real-time Trip History updates in Firestore
 */
export function subscribeTripHistory(
  userId: string,
  callback: (snapshot: QuerySnapshot<DocumentData>) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const historyRef = collection(db, COLLECTION_ROUTE_HISTORY);
  const q = query(historyRef, where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => callback(snapshot),
    (err) => onError && onError(err)
  );
}

/**
 * Delete a trip document by Document ID
 */
export async function deleteTrip(docId: string): Promise<void> {
  const tripRef = doc(db, COLLECTION_ROUTE_HISTORY, docId);
  await deleteDoc(tripRef);
}

/**
 * Real-time listener for dashboard stats / trip history updates
 */
export function subscribeDashboardStats(
  userId: string,
  callback: (snapshot: QuerySnapshot<DocumentData>) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return subscribeTripHistory(userId, callback, onError);
}

/**
 * Update user's Eco Score
 */
export async function updateEcoScore(
  uid: string,
  newScore: number
): Promise<void> {
  await updateUserProfileData(uid, { ecoScore: newScore });
}

/**
 * Update lastLogin timestamp for user
 */
export async function updateLastLogin(uid: string): Promise<void> {
  const userRef = doc(db, COLLECTION_USERS, uid);
  await updateDoc(userRef, {
    lastLogin: serverTimestamp(),
  });
}
