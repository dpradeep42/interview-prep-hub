import type { FirebaseApp, FirebaseOptions } from 'firebase/app';

let appPromise: Promise<FirebaseApp> | null = null;

export function resolveFirebaseConfig(): FirebaseOptions | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '';
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '';
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '';
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '';
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '';
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '';
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  return {
    apiKey,
    authDomain,
    projectId,
    appId,
    ...(storageBucket ? { storageBucket } : {}),
    ...(messagingSenderId ? { messagingSenderId } : {}),
  };
}

export function isFirebaseConfigured(): boolean {
  return resolveFirebaseConfig() !== null;
}

export async function getFirebaseApp(): Promise<FirebaseApp> {
  const config = resolveFirebaseConfig();
  if (!config) throw new Error('Firebase is not configured');
  if (!appPromise) {
    appPromise = import('firebase/app').then(({ initializeApp }) => initializeApp(config));
  }
  return appPromise;
}

export function authErrorMessage(error: unknown): string {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : '';
  switch (code) {
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Authentication. Add it under Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'That sign-in provider is disabled in Firebase Authentication.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists for this email with the other provider. Sign in with that one.';
    case 'auth/popup-blocked':
      return 'The browser blocked the sign-in popup. Allow popups, or try again to use a redirect.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/network-request-failed':
      return 'The network request to Firebase failed. Check your connection and try again.';
    case 'permission-denied':
      return 'Firestore denied the write. Publish the security rules in this repo.';
    default:
      return 'Sign-in did not finish. Check the Firebase providers and try again.';
  }
}
