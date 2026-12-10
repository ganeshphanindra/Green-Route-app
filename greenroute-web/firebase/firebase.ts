import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    'AIzaSyAo7ZYdYwUGkF-M5tMVyFI1pMdzUwToSqY',
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    'greenroute-2741d.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'greenroute-2741d',
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    'greenroute-2741d.firebasestorage.app',
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '230710197327',
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    '1:230710197327:web:8cc3cbeff49bf9e7273e3a',
};

// Initialize Firebase App
const app: FirebaseApp = !getApps().length
  ? initializeApp(firebaseConfig)
  : getApp();

// Initialize Firebase Services
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);
const storage: FirebaseStorage = getStorage(app);

// Cloudinary Integration Placeholder (for image optimization & uploads)
export interface CloudinaryConfig {
  cloudName: string;
  uploadPreset: string;
  apiUrl: string;
}

export const cloudinaryConfig: CloudinaryConfig = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '',
  uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '',
  apiUrl: `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'placeholder'}/image/upload`,
};

/**
 * Verify Firebase initialization status
 */
export function isFirebaseInitialized(): boolean {
  try {
    return Boolean(app && app.name && auth && db && storage);
  } catch (error) {
    console.error('Firebase initialization check failed:', error);
    return false;
  }
}

export { app, auth, db, storage };
